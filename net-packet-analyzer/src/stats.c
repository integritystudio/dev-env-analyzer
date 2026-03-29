#include "stats.h"
#include "colors.h"
#include <stdio.h>
#include <string.h>

void stats_init(traffic_stats_t *stats) {
    memset(stats, 0, sizeof(*stats));
    stats->start_time = time(NULL);
}

void stats_update(traffic_stats_t *stats, const packet_info_t *pkt) {
    stats->total_packets++;
    stats->total_bytes += pkt->len;
    stats->last_time = pkt->ts.tv_sec;

    switch (pkt->l3_proto) {
    case PROTO_ARP:  stats->arp_packets++; break;
    case PROTO_IPV6: stats->ipv6_packets++; break;
    default: break;
    }

    switch (pkt->l4_proto) {
    case PROTO_TCP:  stats->tcp_packets++; break;
    case PROTO_UDP:  stats->udp_packets++; break;
    case PROTO_ICMP: stats->icmp_packets++; break;
    default: break;
    }

    switch (pkt->l7_proto) {
    case PROTO_DNS:  stats->dns_packets++; break;
    case PROTO_HTTP: stats->http_packets++; break;
    default: break;
    }

    if (pkt->l4_proto != PROTO_TCP && pkt->l4_proto != PROTO_UDP &&
        pkt->l4_proto != PROTO_ICMP && pkt->l3_proto != PROTO_ARP &&
        pkt->l3_proto != PROTO_IPV6) {
        stats->other_packets++;
    }
}

void stats_print(const traffic_stats_t *stats, int use_color) {
    int c = use_color;
    time_t duration = stats->last_time - stats->start_time;
    if (duration < 1) duration = 1;

    double mbps = ((double)stats->total_bytes * 8.0) /
                  ((double)duration * 1000000.0);
    double pps = (double)stats->total_packets / (double)duration;

    printf("\n%s=== Traffic Statistics ===%s\n", clr(CLR_BOLD, c), clr(CLR_RESET, c));
    printf("Duration:      %ld seconds\n", (long)duration);
    printf("Total Packets: %s%llu%s\n", clr(CLR_BOLD, c),
           (unsigned long long)stats->total_packets, clr(CLR_RESET, c));
    printf("Total Bytes:   %s%llu%s (%.2f MB)\n", clr(CLR_BOLD, c),
           (unsigned long long)stats->total_bytes, clr(CLR_RESET, c),
           (double)stats->total_bytes / (1024.0 * 1024.0));
    printf("Throughput:    %.2f Mbps / %.0f pps\n", mbps, pps);
    printf("Connections:   %u\n", stats->unique_connections);
    printf("\n%sProtocol Breakdown:%s\n", clr(CLR_BOLD, c), clr(CLR_RESET, c));
    printf("  %sTCP:  %s %llu (%.1f%%)\n", clr(CLR_CYAN, c), clr(CLR_RESET, c),
           (unsigned long long)stats->tcp_packets,
           stats->total_packets ? 100.0 * (double)stats->tcp_packets / (double)stats->total_packets : 0.0);
    printf("  %sUDP:  %s %llu (%.1f%%)\n", clr(CLR_GREEN, c), clr(CLR_RESET, c),
           (unsigned long long)stats->udp_packets,
           stats->total_packets ? 100.0 * (double)stats->udp_packets / (double)stats->total_packets : 0.0);
    printf("  %sICMP: %s %llu\n", clr(CLR_YELLOW, c), clr(CLR_RESET, c),
           (unsigned long long)stats->icmp_packets);
    printf("  %sDNS:  %s %llu\n", clr(CLR_MAGENTA, c), clr(CLR_RESET, c),
           (unsigned long long)stats->dns_packets);
    printf("  %sHTTP: %s %llu\n", clr(CLR_BLUE, c), clr(CLR_RESET, c),
           (unsigned long long)stats->http_packets);
    printf("  ARP:   %llu\n", (unsigned long long)stats->arp_packets);
    printf("  IPv6:  %llu\n", (unsigned long long)stats->ipv6_packets);
    printf("  Other: %llu\n", (unsigned long long)stats->other_packets);
}
