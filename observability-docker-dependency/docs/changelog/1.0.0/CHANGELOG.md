# Changelog — v1.0.0

## [1.0.0] — 2026-03-28

### Added
- `.mcp.json` — project-level MCP server config registering the GitHub MCP server for Claude Code
- `Makefile` targets: `run` (runs agent module), `mcp-check` (pulls GitHub MCP Docker image)

### Changed
- Model updated from `claude-sonnet-4-5` to `claude-sonnet-4-6`
- `mcp-server-git` replaced with `mcp>=1.26.0` (official MCP Python SDK)
- All dependencies pinned to latest versions:
  - `claude-agent-sdk>=0.1.51`
  - `python-dotenv>=1.2.2`
  - `fastapi>=0.135.2`
  - `uvicorn[standard]>=0.42.0`
  - `mcp>=1.26.0`
  - `pytest>=9.0.2`
  - `black>=26.3.1`
  - `pylint>=4.0.5`
  - `mypy>=1.19.1`
- Dev dependencies uncommented and active in `requirements.txt` and `setup.py`
- Python requirement bumped from `>=3.11` to `>=3.12`
- README: corrected dependency name, Python version, and added `.mcp.json` to project structure

### Removed
- `src/observability_agent/README_ENHANCED.md` (stale auto-generated file)

---

## [0.1.0] — 2025-11-17

### Added
- Initial project structure following Python `src-layout` convention
- `src/observability_agent/agent.py` — core agent with `send_query`, `get_activity_text`, `print_activity`
- `src/observability_agent/__init__.py` — package exports
- `setup.py` — installable package configuration
- `requirements.txt` — pinned dependencies
- `docker/Dockerfile` and `docker/docker-compose.yml` — containerized deployment
- `tests/` and `docs/` directories
- `.gitignore` — Python, virtualenv, IDE, and Docker patterns
- `README.md` — project documentation with install, usage, and API reference
- `docs/REORGANIZATION_SUMMARY.md` — migration notes from flat to src-layout structure

### Changed
- Moved `agent.py` from root to `src/observability_agent/agent.py`
- Moved `Dockerfile` and `docker-compose.yml` into `docker/` subdirectory
- Import path changed from `from agent import send_query` to `from observability_agent import send_query`
