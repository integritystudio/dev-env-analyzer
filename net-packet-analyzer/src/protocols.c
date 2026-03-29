#include "protocols.h"
#include <string.h>
#include <arpa/inet.h>
#include <net/ethernet.h>
#include <netinet/ip.h>
#include <netinet/tcp.h>
#include <netinet/udp.h>
#include <netinet/ip_icmp.h>

#define DNS_PORT 53
#define HTTP_PORT 80
#define HTTP_ALT_PORT 8080

int parse_ethernet(const uint8_t *data, uint32_t len, packet_info_t *pkt) {
    if (len < 14) return -1;

    memcpy(pkt->eth_dst, data, NPA_ETH_ALEN);
    memcpy(pkt->eth_src, data + NPA_ETH_ALEN, NPA_ETH_ALEN);
    pkt->eth_type = ntohs(*(uint16_t *)(data + 12));

    switch (pkt->eth_type) {
    case ETHERTYPE_IP:   pkt->l3_proto = PROTO_IP; break;
    case ETHERTYPE_IPV6: pkt->l3_proto = PROTO_IPV6; break;
    case ETHERTYPE_ARP:  pkt->l3_proto = PROTO_ARP; break;
    default:             pkt->l3_proto = PROTO_UNKNOWN; break;
    }

    return 14; /* Ethernet header length */
}

int parse_ip(const uint8_t *data, uint32_t len, packet_info_t *pkt) {
    if (len < 20) return -1;

    const struct ip *iph = (const struct ip *)data;
    uint32_t hdr_len = (uint32_t)iph->ip_hl * 4;
    if (hdr_len < 20 || hdr_len > len) return -1;

    pkt->ip_version = iph->ip_v;
    pkt->ip_src = iph->ip_src.s_addr;
    pkt->ip_dst = iph->ip_dst.s_addr;
    pkt->ip_proto = iph->ip_p;
    pkt->ip_ttl = iph->ip_ttl;
    pkt->ip_total_len = ntohs(iph->ip_len);
    pkt->ip_tos = iph->ip_tos;

    switch (iph->ip_p) {
    case IPPROTO_TCP:  pkt->l4_proto = PROTO_TCP; break;
    case IPPROTO_UDP:  pkt->l4_proto = PROTO_UDP; break;
    case IPPROTO_ICMP: pkt->l4_proto = PROTO_ICMP; break;
    default:           pkt->l4_proto = PROTO_UNKNOWN; break;
    }

    return (int)hdr_len;
}

int parse_tcp(const uint8_t *data, uint32_t len, packet_info_t *pkt) {
    if (len < 20) return -1;

    const struct tcphdr *tcph = (const struct tcphdr *)data;
    uint32_t hdr_len = (uint32_t)tcph->th_off * 4;
    if (hdr_len < 20 || hdr_len > len) return -1;

    pkt->src_port = ntohs(tcph->th_sport);
    pkt->dst_port = ntohs(tcph->th_dport);
    pkt->tcp_flags = tcph->th_flags;
    pkt->tcp_seq = ntohl(tcph->th_seq);
    pkt->tcp_ack = ntohl(tcph->th_ack);
    pkt->tcp_window = ntohs(tcph->th_win);

    pkt->payload = data + hdr_len;
    pkt->payload_len = len - hdr_len;

    /* Detect L7 protocol */
    if (pkt->src_port == DNS_PORT || pkt->dst_port == DNS_PORT) {
        pkt->l7_proto = PROTO_DNS;
    } else if (pkt->src_port == HTTP_PORT || pkt->dst_port == HTTP_PORT ||
               pkt->src_port == HTTP_ALT_PORT || pkt->dst_port == HTTP_ALT_PORT) {
        pkt->l7_proto = PROTO_HTTP;
    }

    return (int)hdr_len;
}

int parse_udp(const uint8_t *data, uint32_t len, packet_info_t *pkt) {
    if (len < 8) return -1;

    const struct udphdr *udph = (const struct udphdr *)data;
    pkt->src_port = ntohs(udph->uh_sport);
    pkt->dst_port = ntohs(udph->uh_dport);

    pkt->payload = data + 8;
    pkt->payload_len = len - 8;

    if (pkt->src_port == DNS_PORT || pkt->dst_port == DNS_PORT) {
        pkt->l7_proto = PROTO_DNS;
    } else if (pkt->src_port == HTTP_PORT || pkt->dst_port == HTTP_PORT ||
               pkt->src_port == HTTP_ALT_PORT || pkt->dst_port == HTTP_ALT_PORT) {
        pkt->l7_proto = PROTO_HTTP;
    }

    return 8;
}

int parse_icmp(const uint8_t *data, uint32_t len, packet_info_t *pkt) {
    if (len < 8) return -1;

    pkt->payload = data + 8;
    pkt->payload_len = len - 8;

    return 8;
}

int parse_dns(const uint8_t *data, uint32_t len, packet_info_t *pkt) {
    (void)data;
    /* Minimal DNS validation: header is 12 bytes */
    if (len < 12) return -1;
    pkt->l7_proto = PROTO_DNS;
    return 0;
}

int parse_http(const uint8_t *data, uint32_t len, packet_info_t *pkt) {
    if (len < 4) return -1;

    /* Check for common HTTP methods or response */
    if (memcmp(data, "GET ", 4) == 0 ||
        memcmp(data, "POST", 4) == 0 ||
        memcmp(data, "PUT ", 4) == 0 ||
        memcmp(data, "HEAD", 4) == 0 ||
        memcmp(data, "HTTP", 4) == 0 ||
        (len >= 6 && memcmp(data, "DELETE", 6) == 0) ||
        (len >= 5 && memcmp(data, "PATCH", 5) == 0)) {
        pkt->l7_proto = PROTO_HTTP;
        return 0;
    }

    return -1;
}
