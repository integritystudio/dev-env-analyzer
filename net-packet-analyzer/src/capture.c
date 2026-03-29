#include "capture.h"
#include "decode.h"
#include <stdio.h>
#include <string.h>

static void pcap_callback(u_char *user, const struct pcap_pkthdr *hdr,
                           const u_char *data) {
    capture_t *cap = (capture_t *)user;
    packet_info_t pkt;

    memset(&pkt, 0, sizeof(pkt));
    if (decode_packet(data, hdr->caplen, hdr->len, hdr->ts,
                      cap->datalink, &pkt) < 0) {
        return;
    }

    /* Write raw packet to PCAP dump if configured */
    if (cap->dumper) {
        pcap_dump((u_char *)cap->dumper, hdr, data);
    }

    if (cap->handler) {
        cap->handler(&pkt, cap->handler_ctx);
    }
}

int capture_init(capture_t *cap, config_t *cfg) {
    char errbuf[PCAP_ERRBUF_SIZE];
    struct bpf_program fp;

    memset(cap, 0, sizeof(*cap));
    cap->config = cfg;

    /* Offline pcap file or live capture */
    if (cfg->read_pcap[0] != '\0') {
        cap->handle = pcap_open_offline(cfg->read_pcap, errbuf);
        if (!cap->handle) {
            fprintf(stderr, "Error opening pcap file '%s': %s\n",
                    cfg->read_pcap, errbuf);
            return -1;
        }
    } else {
        /* Use default interface if none specified */
        if (cfg->interface[0] == '\0') {
            pcap_if_t *devs = NULL;
            if (pcap_findalldevs(&devs, errbuf) < 0 || devs == NULL) {
                fprintf(stderr, "Error finding default interface: %s\n", errbuf);
                return -1;
            }
            strncpy(cfg->interface, devs->name, NPA_MAX_IFACE_LEN - 1);
            pcap_freealldevs(devs);
        }

        cap->handle = pcap_open_live(cfg->interface, cfg->snaplen,
                                      cfg->promisc, cfg->timeout_ms, errbuf);
        if (!cap->handle) {
            fprintf(stderr, "Error opening %s: %s\n", cfg->interface, errbuf);
            return -1;
        }
    }

    cap->datalink = pcap_datalink(cap->handle);

    /* Apply BPF filter */
    if (cfg->filter[0] != '\0') {
        if (pcap_compile(cap->handle, &fp, cfg->filter, 1,
                         PCAP_NETMASK_UNKNOWN) < 0) {
            fprintf(stderr, "Error compiling filter '%s': %s\n",
                    cfg->filter, pcap_geterr(cap->handle));
            pcap_close(cap->handle);
            return -1;
        }
        if (pcap_setfilter(cap->handle, &fp) < 0) {
            fprintf(stderr, "Error setting filter: %s\n",
                    pcap_geterr(cap->handle));
            pcap_freecode(&fp);
            pcap_close(cap->handle);
            return -1;
        }
        pcap_freecode(&fp);
    }

    /* Open PCAP dump file if configured */
    if (cfg->export_pcap[0] != '\0') {
        cap->dumper = pcap_dump_open(cap->handle, cfg->export_pcap);
        if (!cap->dumper) {
            fprintf(stderr, "Error opening pcap dump: %s\n",
                    pcap_geterr(cap->handle));
        }
    }

    return 0;
}

int capture_start(capture_t *cap, packet_handler_fn handler, void *ctx) {
    cap->handler = handler;
    cap->handler_ctx = ctx;
    cap->running = 1;

    int count = cap->config->max_packets > 0 ? cap->config->max_packets : -1;
    int ret = pcap_loop(cap->handle, count, pcap_callback, (u_char *)cap);

    if (ret == -1 && cap->running) {
        fprintf(stderr, "Capture error: %s\n", pcap_geterr(cap->handle));
        return -1;
    }
    return 0;
}

void capture_stop(capture_t *cap) {
    cap->running = 0;
    if (cap->handle) {
        pcap_breakloop(cap->handle);
    }
}

void capture_cleanup(capture_t *cap) {
    if (cap->dumper) {
        pcap_dump_close(cap->dumper);
        cap->dumper = NULL;
    }
    if (cap->handle) {
        pcap_close(cap->handle);
        cap->handle = NULL;
    }
}
