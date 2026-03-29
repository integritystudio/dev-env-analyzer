#include "common.h"
#include <stdio.h>
#include <string.h>

const char *protocol_name(protocol_t proto) {
    switch (proto) {
    case PROTO_ARP:     return "ARP";
    case PROTO_IP:      return "IPv4";
    case PROTO_IPV6:    return "IPv6";
    case PROTO_TCP:     return "TCP";
    case PROTO_UDP:     return "UDP";
    case PROTO_ICMP:    return "ICMP";
    case PROTO_ICMPV6:  return "ICMPv6";
    case PROTO_DNS:     return "DNS";
    case PROTO_HTTP:    return "HTTP";
    default:            return "Unknown";
    }
}

const char *tcp_state_name(tcp_state_t state) {
    switch (state) {
    case TCP_STATE_NEW:         return "NEW";
    case TCP_STATE_SYN_SENT:    return "SYN_SENT";
    case TCP_STATE_SYN_RECV:    return "SYN_RECV";
    case TCP_STATE_ESTABLISHED: return "ESTABLISHED";
    case TCP_STATE_FIN_WAIT:    return "FIN_WAIT";
    case TCP_STATE_CLOSE_WAIT:  return "CLOSE_WAIT";
    case TCP_STATE_CLOSED:      return "CLOSED";
    default:                    return "UNKNOWN";
    }
}

const char *alert_type_name(alert_type_t type) {
    switch (type) {
    case ALERT_PORT_SCAN:    return "PORT_SCAN";
    case ALERT_HIGH_TRAFFIC: return "HIGH_TRAFFIC";
    case ALERT_SYN_FLOOD:    return "SYN_FLOOD";
    case ALERT_DNS_TUNNEL:   return "DNS_TUNNEL";
    case ALERT_LARGE_PACKET: return "LARGE_PACKET";
    default:                 return "UNKNOWN";
    }
}

void ip_to_str(uint32_t ip, char *buf, size_t len) {
    uint8_t *b = (uint8_t *)&ip;
    snprintf(buf, len, "%u.%u.%u.%u", b[0], b[1], b[2], b[3]);
}

void mac_to_str(const uint8_t *mac, char *buf, size_t len) {
    snprintf(buf, len, "%02x:%02x:%02x:%02x:%02x:%02x",
             mac[0], mac[1], mac[2], mac[3], mac[4], mac[5]);
}

void tcp_flags_to_str(uint8_t flags, char *buf, size_t len) {
    size_t pos = 0;
    buf[0] = '\0';
    if (flags & TCP_SYN) pos += (size_t)snprintf(buf + pos, len - pos, "SYN ");
    if (flags & TCP_ACK) pos += (size_t)snprintf(buf + pos, len - pos, "ACK ");
    if (flags & TCP_FIN) pos += (size_t)snprintf(buf + pos, len - pos, "FIN ");
    if (flags & TCP_RST) pos += (size_t)snprintf(buf + pos, len - pos, "RST ");
    if (flags & TCP_PSH) pos += (size_t)snprintf(buf + pos, len - pos, "PSH ");
    if (flags & TCP_URG) pos += (size_t)snprintf(buf + pos, len - pos, "URG ");
    if (pos > 0) buf[pos - 1] = '\0'; /* trim trailing space */
}
