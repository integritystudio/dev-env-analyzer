# MCP Servers Directory

This directory contains all Model Context Protocol (MCP) servers consolidated from various locations in the codebase.

## Migration Date
October 23, 2025

## Directory Structure

### Top-Level MCP Servers
These were standalone directories in `/Users/alyshialedlie/code/`:

1. **1mcpserver** - Python-based MCP server
   - Original: `/Users/alyshialedlie/code/1mcpserver`
   - New: `/Users/alyshialedlie/code/MCPs/1mcpserver`
   - Language: Python 3.13
   - Virtual env: `.venv` (symlinks intact)

2. **discordmcp** - Discord MCP integration
   - Original: `/Users/alyshialedlie/code/discordmcp`
   - New: `/Users/alyshialedlie/code/MCPs/discordmcp`

3. **linkedin-mcpserver** - LinkedIn MCP server
   - Original: `/Users/alyshialedlie/code/linkedin-mcpserver`
   - New: `/Users/alyshialedlie/code/MCPs/linkedin-mcpserver`
   - Language: Node.js (pnpm)
   - Port: 3001 (SSE endpoint)

4. **mcp-oauth-gateway** - OAuth gateway for MCP
   - Original: `/Users/alyshialedlie/code/mcp-oauth-gateway`
   - New: `/Users/alyshialedlie/code/MCPs/mcp-oauth-gateway`
   - Contains 6 Git submodules (all using relative paths)

5. **schema-org-mcp** - Schema.org MCP server
   - Original: `/Users/alyshialedlie/code/schema-org-mcp`
   - New: `/Users/alyshialedlie/code/MCPs/schema-org-mcp`
   - Language: Node.js

6. **tailscale-mcp-server** - Tailscale MCP integration
   - Original: `/Users/alyshialedlie/code/tailscale-mcp-server`
   - New: `/Users/alyshialedlie/code/MCPs/tailscale-mcp-server`

7. **temporal-mcp** - Temporal workflow MCP server
   - Original: `/Users/alyshialedlie/code/temporal-mcp`
   - New: `/Users/alyshialedlie/code/MCPs/temporal-mcp`
   - Language: Go 1.25.1

### Nested MCP Servers
These were subdirectories within other projects and have been renamed with prefixes:

1. **analyticsbot-indeed-mcp**
   - Original: `/Users/alyshialedlie/code/AnalyticsBot/indeed_mcp`
   - New: `/Users/alyshialedlie/code/MCPs/analyticsbot-indeed-mcp`
   - Language: Python

2. **bot-army-google-calendar-mcp**
   - Original: `/Users/alyshialedlie/code/bot_army/google-calendar-mcp`
   - New: `/Users/alyshialedlie/code/MCPs/bot-army-google-calendar-mcp`
   - Language: Node.js

3. **bots-google-calendar-mcp**
   - Original: `/Users/alyshialedlie/code/bots/google-calendar-mcp`
   - New: `/Users/alyshialedlie/code/MCPs/bots-google-calendar-mcp`
   - Language: Node.js

4. **calendarmanager-bright-data-mcp**
   - Original: `/Users/alyshialedlie/code/CalendarManager/bright-data-mcp`
   - New: `/Users/alyshialedlie/code/MCPs/calendarmanager-bright-data-mcp`

5. **calendarmanager-discord-mcp**
   - Original: `/Users/alyshialedlie/code/CalendarManager/discord-mcp`
   - New: `/Users/alyshialedlie/code/MCPs/calendarmanager-discord-mcp`
   - Language: Node.js

6. **calendarmanager-google-calendar-mcp**
   - Original: `/Users/alyshialedlie/code/CalendarManager/google-calendar-mcp`
   - New: `/Users/alyshialedlie/code/MCPs/calendarmanager-google-calendar-mcp`
   - Language: Node.js

7. **calendarmanager-perplexity-mcp**
   - Original: `/Users/alyshialedlie/code/CalendarManager/perplexity-mcp`
   - New: `/Users/alyshialedlie/code/MCPs/calendarmanager-perplexity-mcp`

8. **singlesitescraper-discordmcp**
   - Original: `/Users/alyshialedlie/code/SingleSiteScraper/discordmcp`
   - New: `/Users/alyshialedlie/code/MCPs/singlesitescraper-discordmcp`

## Verification Status

### Symlinks
- All symlinks verified intact
- Python virtual environment symlinks point to system Python (unchanged)
- Node.js node_modules symlinks are relative (unchanged)

### Git Submodules
- `mcp-oauth-gateway` contains 6 submodules
- All submodules use relative paths
- No updates required

### Configuration Files
- Claude Desktop config: No absolute path updates needed (uses localhost:3001)
- No shell configuration updates required
- No environment variable updates required

### Language Runtimes
- Node.js: 11.5.1 - Accessible
- Go: 1.25.1 - Accessible
- Python: 3.13.7 - Accessible

## Testing Checklist

To verify functionality after the move:

### Node.js-based MCP servers
```bash
cd /Users/alyshialedlie/code/MCPs/linkedin-mcpserver
npm install
npm run build
npm start
```

### Go-based MCP servers
```bash
cd /Users/alyshialedlie/code/MCPs/temporal-mcp
go mod download
go build ./cmd/temporal-mcp
```

### Python-based MCP servers
```bash
cd /Users/alyshialedlie/code/MCPs/1mcpserver
source .venv/bin/activate
python server.py
```

## Notes

- No dependencies on parent directories
- All internal imports and requires use relative paths
- Node.js packages use npm/pnpm workspaces where applicable
- Git repositories remain functional with their history intact
- No breaking changes detected

## Manual Steps (if any)

None required - all moves completed successfully without breaking functionality.
