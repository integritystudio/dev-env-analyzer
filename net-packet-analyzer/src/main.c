#include "common.h"
#include "capture.h"
#include "decode.h"
#include "stats.h"
#include "conntrack.h"
#include "alerts.h"
#include "export.h"
#include "colors.h"
#include "geoip.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <signal.h>
#include <getopt.h>
#include <unistd.h>

typedef struct {
    config_t *config;
    traffic_stats_t stats;
    conntrack_table_t conntrack;
    alert_ctx_t alerts;
    export_ctx_t exporter;
    geoip_ctx_t *geoip;
    int use_color;
} app_ctx_t;

static capture_t g_capture;

static void signal_handler(int sig) {
    (void)sig;
    capture_stop(&g_capture);
}

static void packet_handler(const packet_info_t *pkt, void *ctx) {
    app_ctx_t *app = (app_ctx_t *)ctx;

    stats_update(&app->stats, pkt);
    conn_entry_t *conn = conntrack_update(&app->conntrack, pkt);
    if (conn) {
        app->stats.unique_connections = app->conntrack.count;
    }

    if (!app->config->stats_only) {
        decode_print_detail(pkt, app->use_color);

        /* GeoIP annotation */
        if (app->geoip && pkt->l3_proto == PROTO_IP) {
            const char *src_geo = geoip_lookup(app->geoip, pkt->ip_src);
            const char *dst_geo = geoip_lookup(app->geoip, pkt->ip_dst);
            if (src_geo || dst_geo) {
                printf("  %sGeo:%s", clr(CLR_DIM, app->use_color),
                       clr(CLR_RESET, app->use_color));
                if (src_geo) printf(" src=%s", src_geo);
                if (dst_geo) printf(" dst=%s", dst_geo);
                printf("\n");
            }
        }

        if (app->config->verbose && conn) {
            printf("  %sConn:%s state=%s pkts=%u bytes=%llu\n",
                   clr(CLR_DIM, app->use_color), clr(CLR_RESET, app->use_color),
                   tcp_state_name(conn->state),
                   conn->packets_sent + conn->packets_recv,
                   (unsigned long long)(conn->bytes_sent + conn->bytes_recv));
        }
    }

    alerts_check(&app->alerts, pkt, app->use_color);
    export_packet_csv(&app->exporter, pkt);
}

static void print_usage(const char *prog) {
    printf("Usage: %s [OPTIONS]\n\n", prog);
    printf("Network Packet Analyzer v%s\n\n", NPA_VERSION);
    printf("Options:\n");
    printf("  -i, --interface <iface>    Network interface (default: auto)\n");
    printf("  -r, --read-pcap <file>     Read packets from pcap file (offline)\n");
    printf("  -f, --filter <expr>        BPF filter expression\n");
    printf("  -c, --count <n>            Capture n packets then stop\n");
    printf("  -w, --write-pcap <file>    Export captured packets to PCAP file\n");
    printf("  -W, --write-csv <file>     Export packet data to CSV file\n");
    printf("  -g, --geoip <db>           MaxMind GeoLite2 database path\n");
    printf("  -s, --snaplen <bytes>      Capture snap length (default: %d)\n",
           NPA_DEFAULT_SNAPLEN);
    printf("  -P, --no-promisc           Disable promiscuous mode\n");
    printf("  -S, --stats-only           Only show statistics on exit\n");
    printf("  -v, --verbose              Verbose output (connection details)\n");
    printf("  -C, --no-color             Disable color output\n");
    printf("      --port-scan-thresh <n> Port scan alert threshold (default: %d)\n",
           NPA_DEFAULT_PORT_SCAN_THRESH);
    printf("      --syn-flood-thresh <n> SYN flood alert threshold (default: %d)\n",
           NPA_DEFAULT_SYN_FLOOD_THRESH);
    printf("  -h, --help                 Show this help\n");
    printf("  -V, --version              Show version\n");
}

static void config_defaults(config_t *cfg) {
    memset(cfg, 0, sizeof(*cfg));
    cfg->promisc = NPA_DEFAULT_PROMISC;
    cfg->snaplen = NPA_DEFAULT_SNAPLEN;
    cfg->timeout_ms = NPA_DEFAULT_TIMEOUT_MS;
    cfg->port_scan_threshold = NPA_DEFAULT_PORT_SCAN_THRESH;
    cfg->high_traffic_mbps = NPA_DEFAULT_HIGH_TRAFFIC_MBPS;
    cfg->syn_flood_threshold = NPA_DEFAULT_SYN_FLOOD_THRESH;
}

enum {
    OPT_PORT_SCAN_THRESH = 256,
    OPT_SYN_FLOOD_THRESH
};

int main(int argc, char *argv[]) {
    config_t config;
    config_defaults(&config);

    static struct option long_opts[] = {
        {"interface",        required_argument, NULL, 'i'},
        {"read-pcap",       required_argument, NULL, 'r'},
        {"filter",           required_argument, NULL, 'f'},
        {"count",            required_argument, NULL, 'c'},
        {"write-pcap",       required_argument, NULL, 'w'},
        {"write-csv",        required_argument, NULL, 'W'},
        {"geoip",            required_argument, NULL, 'g'},
        {"snaplen",          required_argument, NULL, 's'},
        {"no-promisc",       no_argument,       NULL, 'P'},
        {"stats-only",       no_argument,       NULL, 'S'},
        {"verbose",          no_argument,       NULL, 'v'},
        {"no-color",         no_argument,       NULL, 'C'},
        {"port-scan-thresh", required_argument, NULL, OPT_PORT_SCAN_THRESH},
        {"syn-flood-thresh", required_argument, NULL, OPT_SYN_FLOOD_THRESH},
        {"help",             no_argument,       NULL, 'h'},
        {"version",          no_argument,       NULL, 'V'},
        {NULL, 0, NULL, 0}
    };

    int opt;
    while ((opt = getopt_long(argc, argv, "i:r:f:c:w:W:g:s:PSvChV",
                               long_opts, NULL)) != -1) {
        switch (opt) {
        case 'i':
            strncpy(config.interface, optarg, NPA_MAX_IFACE_LEN - 1);
            break;
        case 'r':
            strncpy(config.read_pcap, optarg, NPA_MAX_PATH_LEN - 1);
            break;
        case 'f':
            strncpy(config.filter, optarg, NPA_MAX_FILTER_LEN - 1);
            break;
        case 'c':
            config.max_packets = atoi(optarg);
            break;
        case 'w':
            strncpy(config.export_pcap, optarg, NPA_MAX_PATH_LEN - 1);
            break;
        case 'W':
            strncpy(config.export_csv, optarg, NPA_MAX_PATH_LEN - 1);
            break;
        case 'g':
            strncpy(config.geoip_db, optarg, NPA_MAX_PATH_LEN - 1);
            break;
        case 's':
            config.snaplen = atoi(optarg);
            break;
        case 'P':
            config.promisc = 0;
            break;
        case 'S':
            config.stats_only = 1;
            break;
        case 'v':
            config.verbose = 1;
            break;
        case 'C':
            config.no_color = 1;
            break;
        case OPT_PORT_SCAN_THRESH:
            config.port_scan_threshold = atoi(optarg);
            break;
        case OPT_SYN_FLOOD_THRESH:
            config.syn_flood_threshold = atoi(optarg);
            break;
        case 'V':
            printf("npa %s\n", NPA_VERSION);
            return 0;
        case 'h':
        default:
            print_usage(argv[0]);
            return opt == 'h' ? 0 : 1;
        }
    }

    /* Set up application context */
    app_ctx_t app;
    memset(&app, 0, sizeof(app));
    app.config = &config;
    app.use_color = !config.no_color && isatty(STDOUT_FILENO);

    stats_init(&app.stats);
    conntrack_init(&app.conntrack);
    alerts_init(&app.alerts, &config, &app.conntrack);

    if (export_init(&app.exporter, &config) < 0) {
        return 1;
    }

    app.geoip = geoip_open(config.geoip_db);

    /* Set up signal handlers */
    signal(SIGINT, signal_handler);
    signal(SIGTERM, signal_handler);

    /* Initialize and start capture */
    if (capture_init(&g_capture, &config) < 0) {
        export_cleanup(&app.exporter);
        geoip_close(app.geoip);
        return 1;
    }

    if (config.read_pcap[0] != '\0') {
        printf("%sReading from %s%s%s\n\n",
               clr(CLR_BOLD, app.use_color),
               clr(CLR_GREEN, app.use_color),
               config.read_pcap,
               clr(CLR_RESET, app.use_color));
    } else {
        printf("%sCapturing on %s%s%s",
               clr(CLR_BOLD, app.use_color),
               clr(CLR_GREEN, app.use_color),
               config.interface,
               clr(CLR_RESET, app.use_color));
        if (config.filter[0] != '\0') {
            printf(" (filter: %s)", config.filter);
        }
        printf(" — press Ctrl-C to stop\n\n");
    }

    capture_start(&g_capture, packet_handler, &app);

    /* Print summary on exit */
    stats_print(&app.stats, app.use_color);
    conntrack_print_all(&app.conntrack, app.use_color);

    if (app.alerts.alert_count > 0) {
        printf("\n%s%u alert(s) triggered during capture%s\n",
               clr(CLR_RED, app.use_color), app.alerts.alert_count,
               clr(CLR_RESET, app.use_color));
    }

    /* Cleanup */
    capture_cleanup(&g_capture);
    export_cleanup(&app.exporter);
    conntrack_cleanup(&app.conntrack);
    geoip_close(app.geoip);

    return 0;
}
