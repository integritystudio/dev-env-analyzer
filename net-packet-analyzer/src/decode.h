#ifndef NPA_DECODE_H
#define NPA_DECODE_H

#include "common.h"

int decode_packet(const uint8_t *data, uint32_t caplen, uint32_t len,
                  struct timeval ts, int datalink, packet_info_t *pkt);
void decode_print_detail(const packet_info_t *pkt, int use_color);

#endif /* NPA_DECODE_H */
