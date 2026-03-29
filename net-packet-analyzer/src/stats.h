#ifndef NPA_STATS_H
#define NPA_STATS_H

#include "common.h"

void stats_init(traffic_stats_t *stats);
void stats_update(traffic_stats_t *stats, const packet_info_t *pkt);
void stats_print(const traffic_stats_t *stats, int use_color);

#endif /* NPA_STATS_H */
