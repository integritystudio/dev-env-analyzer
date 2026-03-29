#ifndef NPA_CAPTURE_H
#define NPA_CAPTURE_H

#include "common.h"
#include <pcap/pcap.h>

typedef void (*packet_handler_fn)(const packet_info_t *pkt, void *ctx);

typedef struct {
    pcap_t *handle;
    pcap_dumper_t *dumper;
    config_t *config;
    packet_handler_fn handler;
    void *handler_ctx;
    int datalink;
    volatile int running;
} capture_t;

int capture_init(capture_t *cap, config_t *cfg);
int capture_start(capture_t *cap, packet_handler_fn handler, void *ctx);
void capture_stop(capture_t *cap);
void capture_cleanup(capture_t *cap);

#endif /* NPA_CAPTURE_H */
