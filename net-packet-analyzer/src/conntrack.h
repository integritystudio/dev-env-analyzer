#ifndef NPA_CONNTRACK_H
#define NPA_CONNTRACK_H

#include "common.h"

typedef struct {
    conn_entry_t *buckets[NPA_CONNTRACK_BUCKETS];
    uint32_t count;
} conntrack_table_t;

void conntrack_init(conntrack_table_t *ct);
conn_entry_t *conntrack_update(conntrack_table_t *ct, const packet_info_t *pkt);
conn_entry_t *conntrack_lookup(conntrack_table_t *ct, const conn_tuple_t *tuple);
void conntrack_print_all(const conntrack_table_t *ct, int use_color);
void conntrack_cleanup(conntrack_table_t *ct);
uint32_t conntrack_unique_dst_ports(const conntrack_table_t *ct, uint32_t src_ip,
                                    time_t since);

#endif /* NPA_CONNTRACK_H */
