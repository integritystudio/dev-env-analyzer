#ifndef NPA_ALERTS_H
#define NPA_ALERTS_H

#include "common.h"
#include "conntrack.h"

#define NPA_MAX_SUPPRESSIONS 256

typedef struct {
    alert_type_t type;
    char message[256];
    time_t timestamp;
    uint32_t src_ip;
} alert_t;

typedef struct {
    uint32_t ip;
    alert_type_t type;
    time_t last_fired;
} alert_suppression_t;

typedef struct {
    uint32_t ip;
    uint64_t syn_count;
    time_t window_start;
} syn_tracker_t;

#define NPA_MAX_SYN_TRACKERS 256

typedef struct {
    config_t *config;
    conntrack_table_t *ct;
    uint32_t alert_count;
    alert_suppression_t suppressions[NPA_MAX_SUPPRESSIONS];
    uint32_t suppression_count;
    syn_tracker_t syn_trackers[NPA_MAX_SYN_TRACKERS];
    uint32_t syn_tracker_count;
} alert_ctx_t;

void alerts_init(alert_ctx_t *ctx, config_t *cfg, conntrack_table_t *ct);
void alerts_check(alert_ctx_t *ctx, const packet_info_t *pkt, int use_color);

#endif /* NPA_ALERTS_H */
