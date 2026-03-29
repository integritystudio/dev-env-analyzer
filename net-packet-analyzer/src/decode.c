#include "decode.h"
#include "protocols.h"
#include "colors.h"
#include <stdio.h>
#include <string.h>
#include <net/ethernet.h>
#include <pcap/pcap.h>

int decode_packet(const uint8_t *data, uint32_t caplen, uint32_t len,
                  struct timeval ts, int datalink, packet_info_t *pkt) {
    int offset = 0;

    pkt->ts = ts;
    pkt->caplen = caplen;
    pkt->len = len;

    /* Layer 2 */
    if (datalink == DLT_EN10MB) {
        offset = parse_ethernet(data, caplen, pkt);
        if (offset < 0) return -1;
    } else if (datalink == DLT_NULL || datalink == DLT_LOOP) {
        /* BSD loopback: 4-byte header with AF family */
        if (caplen < 4) return -1;
        uint32_t family = *(uint32_t *)data;
        if (family == AF_INET) {
            pkt->l3_proto = PROTO_IP;
        } else {
            pkt->l3_proto = PROTO_UNKNOWN;
        }
        offset = 4;
    } else {
        return -1;
    }

    /* Layer 3 */
    if (pkt->l3_proto == PROTO_IP) {
        int ip_off = parse_ip(data + offset, caplen - (uint32_t)offset, pkt);
        if (ip_off < 0) return -1;
        offset += ip_off;

        /* Layer 4 */
        uint32_t remaining = caplen - (uint32_t)offset;
        int l4_off = 0;
        switch (pkt->l4_proto) {
        case PROTO_TCP:
            l4_off = parse_tcp(data + offset, remaining, pkt);
            break;
        case PROTO_UDP:
            l4_off = parse_udp(data + offset, remaining, pkt);
            break;
        case PROTO_ICMP:
            l4_off = parse_icmp(data + offset, remaining, pkt);
            break;
        default:
            pkt->payload = data + offset;
            pkt->payload_len = remaining;
            break;
        }

        if (l4_off >= 0) {
            /* Layer 7 detection on payload */
            if (pkt->l7_proto == PROTO_DNS && pkt->payload_len >= 12) {
                parse_dns(pkt->payload, pkt->payload_len, pkt);
            } else if (pkt->l7_proto == PROTO_HTTP && pkt->payload_len >= 4) {
                parse_http(pkt->payload, pkt->payload_len, pkt);
            } else if (pkt->payload_len >= 4 && pkt->l7_proto == PROTO_UNKNOWN) {
                /* Try to detect HTTP in unlabeled traffic */
                parse_http(pkt->payload, pkt->payload_len, pkt);
            }
        }
    }

    return 0;
}

void decode_print_detail(const packet_info_t *pkt, int use_color) {
    char src_ip[16], dst_ip[16], src_mac[18], dst_mac[18], flags[32];
    int c = use_color;

    ip_to_str(pkt->ip_src, src_ip, sizeof(src_ip));
    ip_to_str(pkt->ip_dst, dst_ip, sizeof(dst_ip));
    mac_to_str(pkt->eth_src, src_mac, sizeof(src_mac));
    mac_to_str(pkt->eth_dst, dst_mac, sizeof(dst_mac));

    /* Timestamp */
    char timebuf[32];
    struct tm *tm = localtime(&pkt->ts.tv_sec);
    strftime(timebuf, sizeof(timebuf), "%H:%M:%S", tm);

    printf("%s%s.%06ld%s ", clr(CLR_DIM, c), timebuf,
           (long)pkt->ts.tv_usec, clr(CLR_RESET, c));

    /* Protocol color */
    protocol_t display_proto = pkt->l7_proto != PROTO_UNKNOWN ?
                               pkt->l7_proto : (pkt->l4_proto != PROTO_UNKNOWN ?
                               pkt->l4_proto : pkt->l3_proto);

    printf("%s%-5s%s ", clr_proto(display_proto, c),
           protocol_name(display_proto), clr(CLR_RESET, c));

    /* Addresses */
    if (pkt->l3_proto == PROTO_IP) {
        printf("%s%s%s", clr(CLR_BOLD, c), src_ip, clr(CLR_RESET, c));
        if (pkt->l4_proto == PROTO_TCP || pkt->l4_proto == PROTO_UDP) {
            printf(":%u", pkt->src_port);
        }
        printf(" -> %s%s%s", clr(CLR_BOLD, c), dst_ip, clr(CLR_RESET, c));
        if (pkt->l4_proto == PROTO_TCP || pkt->l4_proto == PROTO_UDP) {
            printf(":%u", pkt->dst_port);
        }
    } else if (pkt->l3_proto == PROTO_ARP) {
        printf("%s -> %s", src_mac, dst_mac);
    }

    /* TCP flags */
    if (pkt->l4_proto == PROTO_TCP) {
        tcp_flags_to_str(pkt->tcp_flags, flags, sizeof(flags));
        printf(" [%s%s%s]", clr(CLR_YELLOW, c), flags, clr(CLR_RESET, c));
        printf(" seq=%u ack=%u win=%u", pkt->tcp_seq, pkt->tcp_ack,
               pkt->tcp_window);
    }

    printf(" len=%u", pkt->len);

    /* L7 info */
    if (pkt->l7_proto == PROTO_HTTP && pkt->payload_len > 0) {
        /* Print first line of HTTP */
        const uint8_t *end = memchr(pkt->payload, '\r', pkt->payload_len);
        if (!end) end = memchr(pkt->payload, '\n', pkt->payload_len);
        int http_len = end ? (int)(end - pkt->payload) : (int)pkt->payload_len;
        if (http_len > 80) http_len = 80;
        printf(" %s%.*s%s", clr(CLR_BLUE, c), http_len,
               (const char *)pkt->payload, clr(CLR_RESET, c));
    }

    printf("\n");
}
