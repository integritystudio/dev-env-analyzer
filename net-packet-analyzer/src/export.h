#ifndef NPA_EXPORT_H
#define NPA_EXPORT_H

#include "common.h"
#include <stdio.h>

typedef struct {
    FILE *csv_fp;
    int csv_header_written;
} export_ctx_t;

int export_init(export_ctx_t *ctx, const config_t *cfg);
void export_packet_csv(export_ctx_t *ctx, const packet_info_t *pkt);
void export_cleanup(export_ctx_t *ctx);

#endif /* NPA_EXPORT_H */
