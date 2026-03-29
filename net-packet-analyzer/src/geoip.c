#include "geoip.h"
#include <stdio.h>
#include <string.h>
#include <stdlib.h>

#ifdef USE_GEOIP
#include <maxminddb.h>

struct geoip_ctx {
    MMDB_s mmdb;
    int valid;
    char result_buf[128];
};

geoip_ctx_t *geoip_open(const char *db_path) {
    if (!db_path || db_path[0] == '\0') return NULL;

    geoip_ctx_t *ctx = calloc(1, sizeof(*ctx));
    if (!ctx) return NULL;

    int status = MMDB_open(db_path, MMDB_MODE_MMAP, &ctx->mmdb);
    if (status != MMDB_SUCCESS) {
        fprintf(stderr, "GeoIP: cannot open %s: %s\n",
                db_path, MMDB_strerror(status));
        free(ctx);
        return NULL;
    }
    ctx->valid = 1;
    return ctx;
}

const char *geoip_lookup(geoip_ctx_t *ctx, uint32_t ip) {
    if (!ctx || !ctx->valid) return NULL;

    char ip_str[16];
    ip_to_str(ip, ip_str, sizeof(ip_str));

    int gai_error, mmdb_error;
    MMDB_lookup_result_s result =
        MMDB_lookup_string(&ctx->mmdb, ip_str, &gai_error, &mmdb_error);

    if (gai_error || mmdb_error != MMDB_SUCCESS || !result.found_entry)
        return NULL;

    MMDB_entry_data_s country, city;
    MMDB_get_value(&result.entry, &country,
                   "country", "names", "en", NULL);
    MMDB_get_value(&result.entry, &city,
                   "city", "names", "en", NULL);

    if (country.has_data && city.has_data) {
        snprintf(ctx->result_buf, sizeof(ctx->result_buf),
                 "%.*s, %.*s",
                 (int)city.data_size, city.utf8_string,
                 (int)country.data_size, country.utf8_string);
    } else if (country.has_data) {
        snprintf(ctx->result_buf, sizeof(ctx->result_buf),
                 "%.*s", (int)country.data_size, country.utf8_string);
    } else {
        return NULL;
    }

    return ctx->result_buf;
}

void geoip_close(geoip_ctx_t *ctx) {
    if (!ctx) return;
    if (ctx->valid) MMDB_close(&ctx->mmdb);
    free(ctx);
}

#else /* !USE_GEOIP */

struct geoip_ctx { int dummy; };

geoip_ctx_t *geoip_open(const char *db_path) {
    if (db_path && db_path[0] != '\0') {
        fprintf(stderr, "GeoIP: not compiled with GeoIP support. "
                "Rebuild with: make GEOIP=1\n");
    }
    return NULL;
}

const char *geoip_lookup(geoip_ctx_t *ctx, uint32_t ip) {
    (void)ctx; (void)ip;
    return NULL;
}

void geoip_close(geoip_ctx_t *ctx) {
    (void)ctx;
}

#endif /* USE_GEOIP */
