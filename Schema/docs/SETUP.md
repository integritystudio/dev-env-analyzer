# Setup Guide

This guide will help you set up the Schema.org MCP Server for different environments.

## Prerequisites

- Node.js 20.x or higher
- npm or yarn package manager

## Installation

1. Clone the repository and navigate to the Schema directory:
   ```bash
   cd /Users/alyshialedlie/code/ISInternal/Schema
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the project:
   ```bash
   npm run build
   ```

## Configuration

### Claude Desktop

Add the following to your Claude Desktop configuration file:
- Location: `~/Library/Application Support/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "schema-org": {
      "command": "node",
      "args": ["/Users/alyshialedlie/code/ISInternal/Schema/dist/index.js"]
    }
  }
}
```

Or use the automated setup script:
```bash
./setup.sh
```

### Amazon Q

Use the Amazon Q setup script:
```bash
./setup-amazonq-mcp.sh
```

This will configure the MCP server at `~/.config/amazon-q/mcp.json`

## Testing

Run the test suite:
```bash
npm test
```

## Development

Run TypeScript in watch mode:
```bash
npm run dev
```

## Troubleshooting

- Ensure Node.js version is 20.x or higher
- Verify all dependencies are installed with `npm install`
- Check that the build completed successfully by verifying the `dist/` directory exists
- For Claude Desktop, restart the application after updating the configuration
