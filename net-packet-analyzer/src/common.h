#ifndef NPA_COMMON_H
#define NPA_COMMON_H

#include <stdint.h>
#include <time.h>
#include <sys/time.h>
#include <netinet/in.h>

#define NPA_VERSION "1.0.0"
#define NPA_MAX_FILTER_LEN 1024
#define NPA_MAX_PATH_LEN 256
#define NPA_MAX_IFACE_LEN 64
#define NPA_DEFAULT_SNAPLEN 65535
#define NPA_DEFAULT_TIMEOUT_MS 1000
#define NPA_DEFAULT_PROMISC 1
#define NPA_CONNTRACK_BUCKETS 4096
#define NPA_ETH_ALEN 6
#define NPA_DNS_MAX_NAME 256
#define NPA_HTTP_MAX_METHOD 16
#define NPA_HTTP_MAX_URI 512

/* Alert thresholds */
#define NPA_DEFAULT_PORT_SCAN_THRESH 20
#define NPA_DEFAULT_HIGH_TRAFFIC_MBPS 100
#define NPA_DEFAULT_SYN_FLOOD_THRESH 100
#define NPA_DEFAULT_LARGE_PKT_BYTES 9000

typedef enum {
    PROTO_UNKNOWN = 0,
    PROTO_ARP,
    PROTO_IP,
    PROTO_IPV6,
    PROTO_TCP,
    PROTO_UDP,
    PROTO_ICMP,
    PROTO_ICMPV6,
    PROTO_DNS,
    PROTO_HTTP
} protocol_t;

typedef enum {
    TCP_STATE_NEW = 0,
    TCP_STATE_SYN_SENT,
    TCP_STATE_SYN_RECV,
    TCP_STATE_ESTABLISHED,
    TCP_STATE_FIN_WAIT,
    TCP_STATE_CLOSE_WAIT,
    TCP_STATE_CLOSED
} tcp_state_t;

typedef enum {
    ALERT_PORT_SCAN = 0,
    ALERT_HIGH_TRAFFIC,
    ALERT_SYN_FLOOD,
    ALERT_DNS_TUNNEL,
    ALERT_LARGE_PACKET,
    ALERT_TYPE_COUNT
} alert_type_t;

typedef struct {
    struct timeval ts;
    uint32_t caplen;
    uint32_t len;

    /* Ethernet */
    uint8_t eth_src[NPA_ETH_ALEN];
    uint8_t eth_dst[NPA_ETH_ALEN];
    uint16_t eth_type;

    /* IP */
    uint8_t ip_version;
    uint32_t ip_src;
    uint32_t ip_dst;
    uint8_t ip_proto;
    uint8_t ip_ttl;
    uint16_t ip_total_len;
    uint8_t ip_tos;

    /* TCP/UDP */
    uint16_t src_port;
    uint16_t dst_port;
    uint8_t tcp_flags;
    uint32_t tcp_seq;
    uint32_t tcp_ack;
    uint16_t tcp_window;

    /* Payload */
    const uint8_t *payload;
    uint32_t payload_len;

    /* Protocol stack */
    protocol_t l3_proto;
    protocol_t l4_proto;
    protocol_t l7_proto;
} packet_info_t;

typedef struct {
    uint32_t src_ip;
    uint32_t dst_ip;
    uint16_t src_port;
    uint16_t dst_port;
    uint8_t protocol;
} conn_tuple_t;

typedef struct conn_entry {
    conn_tuple_t tuple;
    tcp_state_t state;
    uint32_t initiator_ip;
    uint64_t bytes_sent;
    uint64_t bytes_recv;
    uint32_t packets_sent;
    uint32_t packets_recv;
    time_t first_seen;
    time_t last_seen;
    struct conn_entry *next;
} conn_entry_t;

typedef struct {
    uint64_t total_packets;
    uint64_t total_bytes;
    uint64_t tcp_packets;
    uint64_t udp_packets;
    uint64_t icmp_packets;
    uint64_t dns_packets;
    uint64_t http_packets;
    uint64_t arp_packets;
    uint64_t ipv6_packets;
    uint64_t other_packets;
    uint32_t unique_connections;
    time_t start_time;
    time_t last_time;
} traffic_stats_t;

typedef struct {
    char interface[NPA_MAX_IFACE_LEN];
    char filter[NPA_MAX_FILTER_LEN];
    char read_pcap[NPA_MAX_PATH_LEN];
    char export_pcap[NPA_MAX_PATH_LEN];
    char export_csv[NPA_MAX_PATH_LEN];
    char geoip_db[NPA_MAX_PATH_LEN];
    int promisc;
    int snaplen;
    int timeout_ms;
    int max_packets;
    int no_color;
    int verbose;
    int stats_only;
    int port_scan_threshold;
    int high_traffic_mbps;
    int syn_flood_threshold;
} config_t;

/* TCP flag constants */
#define TCP_FIN 0x01
#define TCP_SYN 0x02
#define TCP_RST 0x04
#define TCP_PSH 0x08
#define TCP_ACK 0x10
#define TCP_URG 0x20

const char *protocol_name(protocol_t proto);
const char *tcp_state_name(tcp_state_t state);
const char *alert_type_name(alert_type_t type);
void ip_to_str(uint32_t ip, char *buf, size_t len);
void mac_to_str(const uint8_t *mac, char *buf, size_t len);
void tcp_flags_to_str(uint8_t flags, char *buf, size_t len);

#endif /* NPA_COMMON_H */
