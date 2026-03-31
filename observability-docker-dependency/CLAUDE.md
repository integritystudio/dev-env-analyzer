# observability-agent

## Stack
- Python 3.12, `src-layout` package (`src/observability_agent/`)
- Claude Agent SDK (`claude-agent-sdk`), MCP Python SDK (`mcp`)
- GitHub MCP server via Docker (`ghcr.io/github/github-mcp-server`)

## Commands
- `make install` — install dependencies
- `make run` — run the agent module
- `make test` — `pytest tests/ -v`
- `make lint` — `pylint src/observability_agent/`
- `make format` — `black src/ tests/`
- `make mcp-check` — pull GitHub MCP Docker image

## Key Files
- `src/observability_agent/agent.py` — `send_query()`, `GITHUB_MCP_SERVER`
- `.mcp.json` — GitHub MCP server config for Claude Code
- `requirements.txt` / `setup.py` — dependencies (keep in sync)

## Notes
- `GITHUB_TOKEN` env var required for GitHub MCP server
- Dev deps are active (not commented out) in both `requirements.txt` and `setup.py`
- Changelog lives in `docs/changelog/<version>/CHANGELOG.md`
