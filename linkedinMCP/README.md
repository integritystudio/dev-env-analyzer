# LinkedIn MCP Server

A Model Context Protocol (MCP) server that enables AI assistants to interact with LinkedIn on behalf of authenticated users.

## Overview

This server provides secure OAuth-based access to LinkedIn's API, allowing AI assistants to perform LinkedIn operations through the MCP protocol. It handles authentication flows, token management, and provides tools for LinkedIn interactions.

## Features

### Available Tools

- **user-info**: Retrieves information about the currently logged-in LinkedIn user
  - Returns user's first name, last name, headline, and profile picture

- **create-post**: Creates a new post on LinkedIn
  - Accepts text content and publishes it to the user's LinkedIn feed
  - Posts are published publicly to the main feed

### Authentication

The server implements OAuth 2.0 authentication flow with LinkedIn:
- Secure token storage and management
- Session management with configurable TTLs
- Bearer token authentication for MCP requests
- PKCE (Proof Key for Code Exchange) support

## Architecture

### Core Components

- **index.ts**: Main server entry point
  - Initializes the MCP server with LinkedIn capabilities
  - Configures Express routes for OAuth and SSE transport
  - Registers available tools

- **auth/**: Authentication infrastructure
  - `OAuthServerProvider.ts`: Implements OAuth provider interface
  - `SessionsStore.ts`: Manages OAuth sessions
  - `TokensStore.ts`: Handles token storage and validation
  - `ClientsStore.ts`: Manages OAuth client registrations

- **mcp/**: MCP-specific implementations
  - `Tools.ts`: LinkedIn API tool implementations
  - `TransportsStore.ts`: Manages SSE transport connections

## Installation

### From Source

1. Clone or navigate to this directory
2. Install dependencies:
   ```bash
   npm install
   ```
3. Build the project:
   ```bash
   npm run build
   ```
4. Link globally (optional):
   ```bash
   npm link
   ```

### Global Command

After running `npm link`, the `linkedin-mcp` command will be available globally. If the command is not found, ensure your global npm bin directory is in your PATH:

```bash
# Add to your shell profile (.bashrc, .zshrc, etc.)
export PATH="/Users/alyshialedlie/code/node/bin:$PATH"
```

Alternatively, you can run it directly:
```bash
node /Users/alyshialedlie/code/MCPs/linkedinMCP/build/index.js
```

## Setup

### Environment Variables

Create a `.env` file with the following:

```env
LINKEDIN_CLIENT_ID=your_client_id
LINKEDIN_CLIENT_SECRET=your_client_secret
JWT_SECRET=your_jwt_secret_for_token_signing
```

You can copy `.env.template` as a starting point:
```bash
cp .env.template .env
```

### LinkedIn API Scopes

The server requests the following LinkedIn scopes:
- `r_basicprofile`: Read basic profile information
- `w_member_social`: Write posts on behalf of the member

## API Endpoints

### OAuth Flow
- `GET /authorize`: Initiates OAuth authorization flow
- `GET /callback`: Handles OAuth callback from LinkedIn
- `POST /token`: Exchanges authorization code for access token

### MCP Transport
- `GET /sse`: Establishes Server-Sent Events connection for MCP communication
- `POST /messages`: Handles MCP protocol messages

## Running the Server

Start the server:
```bash
npm start
# or
linkedin-mcp
# or
node build/index.js
```

The server will start on port 3001.

## Usage

The server runs on port 3001 and uses Server-Sent Events (SSE) for real-time MCP communication.

### Connecting with Claude Code

Add the following to your Claude Code MCP settings (`~/.config/claude/mcp_settings.json` or similar):

```json
{
  "mcpServers": {
    "linkedin": {
      "command": "linkedin-mcp"
    }
  }
}
```

Or use the absolute path if the command is not in your PATH:
```json
{
  "mcpServers": {
    "linkedin": {
      "command": "node",
      "args": ["/Users/alyshialedlie/code/MCPs/linkedinMCP/build/index.js"]
    }
  }
}
```

### Authentication Flow

1. Client initiates authorization via `/authorize`
2. User is redirected to LinkedIn for consent
3. LinkedIn redirects back to `/callback` with authorization code
4. Server exchanges code for LinkedIn access tokens
5. Server issues MCP access token to client
6. Client uses MCP token to establish SSE connection and make tool requests

### Making Tool Requests

Tools are invoked through the MCP protocol over SSE transport. Each request requires:
- Valid bearer token
- Session ID for token lookup
- Tool name and parameters

## Error Handling

The server provides comprehensive error handling for:
- LinkedIn API errors (returns status code and error message)
- Invalid API response formats (Zod validation errors)
- Missing or invalid authentication
- Transport connection issues

## Dependencies

- `@modelcontextprotocol/sdk`: MCP protocol implementation
- `linkedin-api-client`: LinkedIn REST API client
- `express`: Web server framework
- `zod`: Schema validation
- `axios`: HTTP client for LinkedIn API requests
