CC      ?= cc
CFLAGS  ?= -Wall -Wextra -O2 -std=c11
LDFLAGS ?= -lpcap

PREFIX  ?= /usr/local
SRCDIR  = src
OBJDIR  = build
TARGET  = npa

SRCS = $(wildcard $(SRCDIR)/*.c)
OBJS = $(SRCS:$(SRCDIR)/%.c=$(OBJDIR)/%.o)

# Optional GeoIP support: make GEOIP=1
ifdef GEOIP
	CFLAGS  += -DUSE_GEOIP
	LDFLAGS += -lmaxminddb
endif

.PHONY: all clean install

all: $(TARGET)

$(TARGET): $(OBJS)
	$(CC) $(OBJS) -o $@ $(LDFLAGS)

$(OBJDIR)/%.o: $(SRCDIR)/%.c | $(OBJDIR)
	$(CC) $(CFLAGS) -c $< -o $@

$(OBJDIR):
	mkdir -p $(OBJDIR)

clean:
	rm -rf $(OBJDIR) $(TARGET)

install: $(TARGET)
	install -d $(PREFIX)/bin
	install -m 755 $(TARGET) $(PREFIX)/bin/
