# Observability Agent

A GitHub monitoring agent with MCP (Model Context Protocol) server support, built on top of the research agent pattern using Claude AI.

## Overview

This observability agent specializes in monitoring GitHub repositories and CI/CD workflows, providing intelligent analysis and automation capabilities through the Claude Agent SDK.

## Features

- **GitHub Monitoring**: Direct integration with GitHub via MCP server
- **Web Search**: Built-in web search capabilities for research
- **File Reading**: Ability to read and analyze repository files
- **Docker Support**: Containerized deployment with Docker and Docker Compose
- **Async Architecture**: Built with async/await for efficient operations
- **MCP Server Integration**: Extensible architecture supporting multiple MCP servers

## Project Structure

```
observability/
├── src/
│   └── observability_agent/
│       ├── __init__.py          # Package initialization
│       └── agent.py             # Main agent implementation
├── .mcp.json                    # MCP server configuration for Claude Code
├── docker/
│   ├── Dockerfile               # Container build configuration
│   └── docker-compose.yml       # Service orchestration
├── tests/                       # Test files (to be added)
├── docs/                        # Additional documentation
├── requirements.txt             # Python dependencies
├── .gitignore                   # Git ignore patterns
└── README.md                    # This file
```

## Installation

### Local Development

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Set up environment variables:
```bash
# Create a .env file with:
GITHUB_TOKEN=your_github_token_here
ANTHROPIC_API_KEY=your_anthropic_api_key
```

3. Use the agent:
```python
from observability_agent import send_query

result = await send_query(
    "Check the latest commits in the main branch",
    use_github=True
)
```

### Docker Deployment

1. Build and run with Docker Compose:
```bash
cd docker
docker-compose up -d
```

2. The service will be available on port 8001

## Configuration

### Environment Variables

- `GITHUB_TOKEN`: GitHub Personal Access Token for API access
- `ANTHROPIC_API_KEY`: API key for Claude AI
- `DOCKER_HOST`: Docker socket path (default: unix:///var/run/docker.sock)

### MCP Servers

The agent comes pre-configured with the GitHub MCP server. You can add custom MCP servers:

```python
custom_servers = {
    "my_server": {
        "command": "docker",
        "args": ["run", "-i", "--rm", "my-mcp-server"],
        "env": {"API_KEY": "..."}
    }
}

result = await send_query(
    "Your query",
    mcp_servers=custom_servers
)
```

## Usage Examples

### Basic Query
```python
import asyncio
from observability_agent import send_query

async def main():
    result = await send_query(
        "Analyze the recent pull requests in the repository"
    )
    print(result)

asyncio.run(main())
```

### Custom Activity Handler
```python
def my_handler(msg):
    print(f"Activity: {msg}")

result = await send_query(
    "Check CI/CD workflow status",
    activity_handler=my_handler
)
```

### Continuing Conversations
```python
# First query
await send_query("What are the open issues?")

# Follow-up query
await send_query(
    "Show me the critical ones",
    continue_conversation=True
)
```

## API Reference

### `send_query()`

Send a query to the observability agent.

**Parameters:**
- `prompt` (str): The query to send
- `activity_handler` (Callable, optional): Callback for activity updates
- `continue_conversation` (bool, optional): Continue previous conversation
- `mcp_servers` (dict, optional): Custom MCP server configuration
- `use_github` (bool, optional): Include GitHub MCP server (default: True)

**Returns:**
- `str | None`: The final result text or None if no result

## Development

### Running Tests
```bash
pytest tests/
```

### Code Style
This project follows PEP 8 style guidelines. Use tools like `black` and `pylint`:
```bash
black src/
pylint src/
```

## Dependencies

- `claude-agent-sdk`: Claude AI agent framework
- `fastapi`: Web framework for API endpoints
- `python-dotenv`: Environment variable management
- `uvicorn`: ASGI server
- `mcp`: Model Context Protocol SDK

## Docker Architecture

The Dockerfile includes:
- Python 3.12 base image
- Docker CLI for MCP server container management
- Node.js for Claude Code CLI
- All required Python dependencies

## License

[Add your license information here]

## Contributing

[Add contribution guidelines here]

## Support

For issues and questions, please open an issue in the repository.
