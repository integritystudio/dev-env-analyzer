#ifndef NPA_PROTOCOLS_H
#define NPA_PROTOCOLS_H

#include "common.h"

int parse_ethernet(const uint8_t *data, uint32_t len, packet_info_t *pkt);
int parse_ip(const uint8_t *data, uint32_t len, packet_info_t *pkt);
int parse_tcp(const uint8_t *data, uint32_t len, packet_info_t *pkt);
int parse_udp(const uint8_t *data, uint32_t len, packet_info_t *pkt);
int parse_icmp(const uint8_t *data, uint32_t len, packet_info_t *pkt);
int parse_dns(const uint8_t *data, uint32_t len, packet_info_t *pkt);
int parse_http(const uint8_t *data, uint32_t len, packet_info_t *pkt);

#endif /* NPA_PROTOCOLS_H */
