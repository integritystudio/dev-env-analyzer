# Indeed MCP Server

A Model Context Protocol (MCP) server that provides AI assistants with access to Indeed's Job Sync API for managing job postings.

## Overview

This MCP server enables AI assistants like Claude Code to interact with Indeed's Employer API, allowing you to:

- Create job postings on Indeed
- Update existing job postings
- Expire/remove job postings
- List active job postings
- Manage OAuth authentication automatically

## Quick Start

### Prerequisites

- Python 3.7 or higher
- Indeed Partner Program access (see [docs/INDEED_SETUP_GUIDE.md](docs/INDEED_SETUP_GUIDE.md))
- Indeed API credentials (Client ID and Client Secret)

### Installation

```bash
# Install dependencies
pip install -r requirements.txt

# Or install the package
pip install -e .
```

### Configuration

Set your Indeed API credentials as environment variables:

```bash
export INDEED_CLIENT_ID="your_client_id"
export INDEED_CLIENT_SECRET="your_client_secret"
export INDEED_SOURCE_NAME="your_company_name"
```

Or use Doppler:

```bash
doppler secrets set INDEED_CLIENT_ID="your_client_id" --project integrity-studio --config dev
doppler secrets set INDEED_CLIENT_SECRET="your_secret" --project integrity-studio --config dev
doppler secrets set INDEED_SOURCE_NAME="your_company_name" --project integrity-studio --config dev
```

### Running the Server

```bash
# Run as a module
python3 -m indeed-mcp

# Or with Doppler
doppler run -- python3 -m indeed-mcp
```

### Testing

```bash
# Run automated tests
python3 tests/test_basic.py

# Run interactive test menu
python3 tests/test_server.py
```

## Available Tools

1. **create_job_posting** - Post a new job to Indeed
2. **update_job_posting** - Update an existing job posting
3. **expire_job_posting** - Remove a job posting
4. **list_job_postings** - List all active job postings
5. **health_check** - Verify API credentials and connection

## Documentation

- [Quick Start Guide](docs/INDEED_QUICK_START.md) - Get up and running in 5 minutes
- [Setup Guide](docs/INDEED_SETUP_GUIDE.md) - Complete setup and configuration
- [Migration Guide](docs/MIGRATION.md) - Code reorganization details

## Project Structure

```
analyticsbot-indeed-mcp/
├── __init__.py           # Package initialization
├── __main__.py           # Entry point for python -m
├── server.py             # MCP server implementation
├── tools.py              # Tool definitions
├── auth/                 # Authentication module
│   ├── __init__.py
│   └── manager.py        # OAuth manager
├── client/               # API client module
│   ├── __init__.py
│   └── job_sync.py       # GraphQL client
├── tests/                # Test suite
│   ├── __init__.py
│   ├── test_basic.py     # Automated tests
│   └── test_server.py    # Interactive tests
└── docs/                 # Documentation
    ├── INDEED_QUICK_START.md
    ├── INDEED_SETUP_GUIDE.md
    └── MIGRATION.md
```

## Requirements

- `requests>=2.28.0` - HTTP library for API calls

## Development

```bash
# Install with dev dependencies
pip install -e ".[dev]"

# Run tests with coverage
pytest --cov=. tests/

# Format code
black .
```

## License

Part of the AnalyticsBot suite - see main repository for license details.

## Support

- Check the [Setup Guide](docs/INDEED_SETUP_GUIDE.md) for troubleshooting
- Run `python3 tests/test_basic.py` for diagnostics
- See [Indeed Partner Documentation](https://docs.indeed.com/)

## Version

1.0.0 - Modular structure with MCP support
