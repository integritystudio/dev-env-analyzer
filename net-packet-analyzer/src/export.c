#include "export.h"
#include <string.h>

int export_init(export_ctx_t *ctx, const config_t *cfg) {
    memset(ctx, 0, sizeof(*ctx));

    if (cfg->export_csv[0] != '\0') {
        ctx->csv_fp = fopen(cfg->export_csv, "w");
        if (!ctx->csv_fp) {
            fprintf(stderr, "Error opening CSV file: %s\n", cfg->export_csv);
            return -1;
        }
    }
    return 0;
}

void export_packet_csv(export_ctx_t *ctx, const packet_info_t *pkt) {
    if (!ctx->csv_fp) return;

    if (!ctx->csv_header_written) {
        fprintf(ctx->csv_fp,
                "timestamp,src_ip,dst_ip,src_port,dst_port,"
                "l3_proto,l4_proto,l7_proto,tcp_flags,length,"
                "ttl,payload_len\n");
        ctx->csv_header_written = 1;
    }

    char src[16], dst[16], flags[32];
    ip_to_str(pkt->ip_src, src, sizeof(src));
    ip_to_str(pkt->ip_dst, dst, sizeof(dst));
    tcp_flags_to_str(pkt->tcp_flags, flags, sizeof(flags));

    fprintf(ctx->csv_fp,
            "%ld.%06ld,%s,%s,%u,%u,%s,%s,%s,%s,%u,%u,%u\n",
            (long)pkt->ts.tv_sec, (long)pkt->ts.tv_usec,
            src, dst, pkt->src_port, pkt->dst_port,
            protocol_name(pkt->l3_proto),
            protocol_name(pkt->l4_proto),
            protocol_name(pkt->l7_proto),
            flags, pkt->len, pkt->ip_ttl, pkt->payload_len);
}

void export_cleanup(export_ctx_t *ctx) {
    if (ctx->csv_fp) {
        fclose(ctx->csv_fp);
        ctx->csv_fp = NULL;
    }
}
