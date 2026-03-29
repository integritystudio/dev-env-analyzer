#ifndef NPA_COLORS_H
#define NPA_COLORS_H

#define CLR_RESET   "\033[0m"
#define CLR_RED     "\033[31m"
#define CLR_GREEN   "\033[32m"
#define CLR_YELLOW  "\033[33m"
#define CLR_BLUE    "\033[34m"
#define CLR_MAGENTA "\033[35m"
#define CLR_CYAN    "\033[36m"
#define CLR_WHITE   "\033[37m"
#define CLR_BOLD    "\033[1m"
#define CLR_DIM     "\033[2m"

const char *clr(const char *code, int enabled);
const char *clr_proto(int proto, int enabled);

#endif /* NPA_COLORS_H */
