#include "conntrack.h"
#include "colors.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static uint32_t tuple_hash(const conn_tuple_t *t) {
    uint32_t h = t->src_ip ^ t->dst_ip;
    h ^= ((uint32_t)t->src_port << 16) | t->dst_port;
    h ^= t->protocol;
    h = (h ^ (h >> 16)) * 0x45d9f3b;
    h = (h ^ (h >> 16)) * 0x45d9f3b;
    return h % NPA_CONNTRACK_BUCKETS;
}

static int tuple_eq(const conn_tuple_t *a, const conn_tuple_t *b) {
    return a->src_ip == b->src_ip && a->dst_ip == b->dst_ip &&
           a->src_port == b->src_port && a->dst_port == b->dst_port &&
           a->protocol == b->protocol;
}

static void tuple_from_pkt(const packet_info_t *pkt, conn_tuple_t *t, int *is_reverse) {
    *is_reverse = 0;
    /* Normalize: lower IP is always src for consistent lookup */
    if (ntohl(pkt->ip_src) <= ntohl(pkt->ip_dst)) {
        t->src_ip = pkt->ip_src;
        t->dst_ip = pkt->ip_dst;
        t->src_port = pkt->src_port;
        t->dst_port = pkt->dst_port;
    } else {
        t->src_ip = pkt->ip_dst;
        t->dst_ip = pkt->ip_src;
        t->src_port = pkt->dst_port;
        t->dst_port = pkt->src_port;
        *is_reverse = 1;
    }
    t->protocol = pkt->ip_proto;
}

void conntrack_init(conntrack_table_t *ct) {
    memset(ct, 0, sizeof(*ct));
}

conn_entry_t *conntrack_update(conntrack_table_t *ct, const packet_info_t *pkt) {
    if (pkt->l3_proto != PROTO_IP) return NULL;
    if (pkt->l4_proto != PROTO_TCP && pkt->l4_proto != PROTO_UDP) return NULL;

    conn_tuple_t tuple;
    int is_reverse;
    tuple_from_pkt(pkt, &tuple, &is_reverse);

    uint32_t idx = tuple_hash(&tuple);
    conn_entry_t *e = ct->buckets[idx];

    while (e) {
        if (tuple_eq(&e->tuple, &tuple)) break;
        e = e->next;
    }

    if (!e) {
        e = calloc(1, sizeof(*e));
        if (!e) return NULL;
        e->tuple = tuple;
        e->state = TCP_STATE_NEW;
        e->initiator_ip = pkt->ip_src;
        e->first_seen = pkt->ts.tv_sec;
        e->next = ct->buckets[idx];
        ct->buckets[idx] = e;
        ct->count++;
    }

    e->last_seen = pkt->ts.tv_sec;

    if (is_reverse) {
        e->bytes_recv += pkt->len;
        e->packets_recv++;
    } else {
        e->bytes_sent += pkt->len;
        e->packets_sent++;
    }

    /* TCP state machine */
    if (pkt->l4_proto == PROTO_TCP) {
        uint8_t flags = pkt->tcp_flags;
        switch (e->state) {
        case TCP_STATE_NEW:
            if (flags & TCP_SYN) e->state = TCP_STATE_SYN_SENT;
            break;
        case TCP_STATE_SYN_SENT:
            if ((flags & TCP_SYN) && (flags & TCP_ACK))
                e->state = TCP_STATE_SYN_RECV;
            if (flags & TCP_RST) e->state = TCP_STATE_CLOSED;
            break;
        case TCP_STATE_SYN_RECV:
            if (flags & TCP_ACK) e->state = TCP_STATE_ESTABLISHED;
            if (flags & TCP_RST) e->state = TCP_STATE_CLOSED;
            break;
        case TCP_STATE_ESTABLISHED:
            if (flags & TCP_FIN) e->state = TCP_STATE_FIN_WAIT;
            if (flags & TCP_RST) e->state = TCP_STATE_CLOSED;
            break;
        case TCP_STATE_FIN_WAIT:
            if (flags & TCP_ACK) e->state = TCP_STATE_CLOSE_WAIT;
            if (flags & TCP_RST) e->state = TCP_STATE_CLOSED;
            break;
        case TCP_STATE_CLOSE_WAIT:
            if (flags & TCP_FIN) e->state = TCP_STATE_CLOSED;
            break;
        case TCP_STATE_CLOSED:
            break;
        }
    }

    return e;
}

conn_entry_t *conntrack_lookup(conntrack_table_t *ct, const conn_tuple_t *tuple) {
    uint32_t idx = tuple_hash(tuple);
    conn_entry_t *e = ct->buckets[idx];
    while (e) {
        if (tuple_eq(&e->tuple, tuple)) return e;
        e = e->next;
    }
    return NULL;
}

void conntrack_print_all(const conntrack_table_t *ct, int use_color) {
    int c = use_color;
    char src[16], dst[16];

    printf("\n%s=== Connection Table (%u connections) ===%s\n",
           clr(CLR_BOLD, c), ct->count, clr(CLR_RESET, c));
    printf("%-22s %-22s %-6s %-12s %10s %10s %8s\n",
           "Source", "Destination", "Proto", "State",
           "Bytes Sent", "Bytes Recv", "Packets");

    for (uint32_t i = 0; i < NPA_CONNTRACK_BUCKETS; i++) {
        conn_entry_t *e = ct->buckets[i];
        while (e) {
            ip_to_str(e->tuple.src_ip, src, sizeof(src));
            ip_to_str(e->tuple.dst_ip, dst, sizeof(dst));

            char src_addr[24], dst_addr[24];
            snprintf(src_addr, sizeof(src_addr), "%s:%u", src, e->tuple.src_port);
            snprintf(dst_addr, sizeof(dst_addr), "%s:%u", dst, e->tuple.dst_port);

            const char *proto = e->tuple.protocol == IPPROTO_TCP ? "TCP" : "UDP";

            printf("%-22s %-22s %-6s %s%-12s%s %10llu %10llu %8u\n",
                   src_addr, dst_addr, proto,
                   e->tuple.protocol == IPPROTO_TCP ? clr(CLR_CYAN, c) : clr(CLR_GREEN, c),
                   e->tuple.protocol == IPPROTO_TCP ? tcp_state_name(e->state) : "---",
                   clr(CLR_RESET, c),
                   (unsigned long long)e->bytes_sent,
                   (unsigned long long)e->bytes_recv,
                   e->packets_sent + e->packets_recv);

            e = e->next;
        }
    }
}

void conntrack_cleanup(conntrack_table_t *ct) {
    for (uint32_t i = 0; i < NPA_CONNTRACK_BUCKETS; i++) {
        conn_entry_t *e = ct->buckets[i];
        while (e) {
            conn_entry_t *next = e->next;
            free(e);
            e = next;
        }
        ct->buckets[i] = NULL;
    }
    ct->count = 0;
}

uint32_t conntrack_unique_dst_ports(const conntrack_table_t *ct, uint32_t src_ip,
                                    time_t since) {
    /* Count unique destination ports for connections initiated by src_ip
       within the time window (connections with last_seen >= since). */
    uint16_t seen[1024];
    uint32_t count = 0;

    for (uint32_t i = 0; i < NPA_CONNTRACK_BUCKETS && count < 1024; i++) {
        conn_entry_t *e = ct->buckets[i];
        while (e && count < 1024) {
            if (e->last_seen < since || e->initiator_ip != src_ip) {
                e = e->next;
                continue;
            }
            /* Derive the actual destination port from the initiator's
               perspective.  The tuple is normalized (lower IP = src),
               so if the initiator matches tuple.src_ip, the destination
               port is tuple.dst_port; otherwise it is tuple.src_port. */
            uint16_t port = (e->initiator_ip == e->tuple.src_ip) ?
                            e->tuple.dst_port : e->tuple.src_port;
            int found = 0;
            for (uint32_t j = 0; j < count; j++) {
                if (seen[j] == port) { found = 1; break; }
            }
            if (!found) seen[count++] = port;
            e = e->next;
        }
    }
    return count;
}
