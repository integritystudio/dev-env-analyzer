#include "alerts.h"
#include "colors.h"
#include <stdio.h>
#include <string.h>

#define SYN_FLOOD_WINDOW_SECS 10
#define PORT_SCAN_WINDOW_SECS 60
#define ALERT_COOLDOWN_SECS 60
#define BITS_PER_MEGABIT 1000000.0

void alerts_init(alert_ctx_t *ctx, config_t *cfg, conntrack_table_t *ct) {
    memset(ctx, 0, sizeof(*ctx));
    ctx->config = cfg;
    ctx->ct = ct;
}

/* Returns 1 if the alert should be suppressed (already fired recently). */
static int check_suppression(alert_ctx_t *ctx, alert_type_t type,
                              uint32_t src_ip, time_t now) {
    for (uint32_t i = 0; i < ctx->suppression_count; i++) {
        if (ctx->suppressions[i].ip == src_ip &&
            ctx->suppressions[i].type == type) {
            if (now - ctx->suppressions[i].last_fired < ALERT_COOLDOWN_SECS) {
                return 1;
            }
            ctx->suppressions[i].last_fired = now;
            return 0;
        }
    }
    /* New entry */
    if (ctx->suppression_count < NPA_MAX_SUPPRESSIONS) {
        alert_suppression_t *s = &ctx->suppressions[ctx->suppression_count++];
        s->ip = src_ip;
        s->type = type;
        s->last_fired = now;
    }
    return 0;
}

static syn_tracker_t *get_syn_tracker(alert_ctx_t *ctx, uint32_t src_ip,
                                       time_t now) {
    for (uint32_t i = 0; i < ctx->syn_tracker_count; i++) {
        if (ctx->syn_trackers[i].ip == src_ip) {
            syn_tracker_t *t = &ctx->syn_trackers[i];
            if (now - t->window_start > SYN_FLOOD_WINDOW_SECS) {
                t->syn_count = 0;
                t->window_start = now;
            }
            return t;
        }
    }
    if (ctx->syn_tracker_count < NPA_MAX_SYN_TRACKERS) {
        syn_tracker_t *t = &ctx->syn_trackers[ctx->syn_tracker_count++];
        t->ip = src_ip;
        t->syn_count = 0;
        t->window_start = now;
        return t;
    }
    return NULL;
}

static void emit_alert(alert_type_t type, uint32_t src_ip,
                        const char *detail, int use_color) {
    int c = use_color;
    char ip_str[16];
    ip_to_str(src_ip, ip_str, sizeof(ip_str));

    printf("%s[ALERT]%s %s%s%s from %s%s%s: %s\n",
           clr(CLR_RED, c), clr(CLR_RESET, c),
           clr(CLR_BOLD, c), alert_type_name(type), clr(CLR_RESET, c),
           clr(CLR_YELLOW, c), ip_str, clr(CLR_RESET, c),
           detail);
}

void alerts_check(alert_ctx_t *ctx, const packet_info_t *pkt, int use_color) {
    config_t *cfg = ctx->config;
    time_t now = pkt->ts.tv_sec;

    /* Large packet detection */
    if (pkt->len > (uint32_t)NPA_DEFAULT_LARGE_PKT_BYTES) {
        if (!check_suppression(ctx, ALERT_LARGE_PACKET, pkt->ip_src, now)) {
            emit_alert(ALERT_LARGE_PACKET, pkt->ip_src,
                       "Oversized packet detected", use_color);
            ctx->alert_count++;
        }
    }

    /* SYN flood detection: per-source-IP SYN count in window */
    if (pkt->l4_proto == PROTO_TCP &&
        (pkt->tcp_flags & TCP_SYN) && !(pkt->tcp_flags & TCP_ACK)) {
        syn_tracker_t *t = get_syn_tracker(ctx, pkt->ip_src, now);
        if (t) {
            t->syn_count++;
            if ((int)t->syn_count > cfg->syn_flood_threshold) {
                if (!check_suppression(ctx, ALERT_SYN_FLOOD, pkt->ip_src, now)) {
                    emit_alert(ALERT_SYN_FLOOD, pkt->ip_src,
                               "Excessive SYN packets in time window", use_color);
                    ctx->alert_count++;
                }
                t->syn_count = 0;
                t->window_start = now;
            }
        }
    }

    /* Port scan detection: only count ports within a sliding time window */
    if (pkt->l3_proto == PROTO_IP && ctx->ct) {
        time_t since = now - PORT_SCAN_WINDOW_SECS;
        uint32_t ports = conntrack_unique_dst_ports(ctx->ct, pkt->ip_src, since);
        if ((int)ports > cfg->port_scan_threshold) {
            if (!check_suppression(ctx, ALERT_PORT_SCAN, pkt->ip_src, now)) {
                emit_alert(ALERT_PORT_SCAN, pkt->ip_src,
                           "Contacting excessive unique destination ports",
                           use_color);
                ctx->alert_count++;
            }
        }
    }

    /* DNS tunnel detection: unusually large DNS packets */
    if (pkt->l7_proto == PROTO_DNS && pkt->payload_len > 512) {
        if (!check_suppression(ctx, ALERT_DNS_TUNNEL, pkt->ip_src, now)) {
            emit_alert(ALERT_DNS_TUNNEL, pkt->ip_src,
                       "Oversized DNS packet (possible tunneling)", use_color);
            ctx->alert_count++;
        }
    }
}
