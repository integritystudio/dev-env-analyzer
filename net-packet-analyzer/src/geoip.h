#ifndef NPA_GEOIP_H
#define NPA_GEOIP_H

#include "common.h"

typedef struct geoip_ctx geoip_ctx_t;

geoip_ctx_t *geoip_open(const char *db_path);
const char *geoip_lookup(geoip_ctx_t *ctx, uint32_t ip);
void geoip_close(geoip_ctx_t *ctx);

#endif /* NPA_GEOIP_H */
