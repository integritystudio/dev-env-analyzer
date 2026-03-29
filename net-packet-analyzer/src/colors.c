#include "colors.h"
#include "common.h"

static const char *empty = "";

const char *clr(const char *code, int enabled) {
    return enabled ? code : empty;
}

const char *clr_proto(int proto, int enabled) {
    if (!enabled) return empty;
    switch (proto) {
    case PROTO_TCP:    return CLR_CYAN;
    case PROTO_UDP:    return CLR_GREEN;
    case PROTO_ICMP:   return CLR_YELLOW;
    case PROTO_DNS:    return CLR_MAGENTA;
    case PROTO_HTTP:   return CLR_BLUE;
    case PROTO_ARP:    return CLR_WHITE;
    default:           return CLR_DIM;
    }
}
