# XControllers MCP Server

A Model Context Protocol (MCP) server that provides tools for implementing secure server-to-client data passing patterns based on the XControllers knowledge base.

## Features

- **Security Analysis**: Detect XSS vulnerabilities and insecure data passing patterns
- **Pattern Recommendations**: Get recommendations for the best pattern based on your requirements
- **Code Generation**: Generate production-ready secure code for various patterns
- **CSP Configuration**: Generate Content Security Policy headers
- **Implementation Validation**: Validate implementations against security checklists
- **Anti-Pattern Detection**: Identify and fix common security anti-patterns

## Installation

```bash
npm install
npm run build
```

## Usage with Claude Desktop

Add to your Claude Desktop configuration (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS):

```json
{
  "mcpServers": {
    "xcontrollers": {
      "command": "node",
      "args": ["/path/to/x-controllers/mcp-server/build/index.js"]
    }
  }
}
```

## Available Tools

### 1. `analyze_code`
Analyze code for XSS vulnerabilities and insecure data passing patterns.

**Parameters:**
- `code` (string, required): Code to analyze
- `language` (string, optional): Programming language (default: 'javascript')

**Example:**
```typescript
{
  "code": "<script>var data = <?php echo json_encode($data); ?>;</script>",
  "language": "php"
}
```

### 2. `recommend_pattern`
Recommend the best xcontroller pattern based on requirements.

**Parameters:**
- `dataSize` (number, required): Size of data in bytes
- `framework` (string, optional): Framework being used
- `security` (string, optional): Security level ('standard', 'high', 'maximum')
- `hasBuildTools` (boolean, optional): Whether project has build tools

**Example:**
```typescript
{
  "dataSize": 50000,
  "framework": "react",
  "security": "high"
}
```

### 3. `generate_secure_code`
Generate secure implementation code for a specific pattern.

**Parameters:**
- `pattern` (string, required): Pattern to implement ('jsonScriptTag', 'dataAttributes', 'windowGlobal')
- `framework` (string, optional): Server framework (default: 'express')
- `includeTests` (boolean, optional): Include test suite (default: true)
- `includeCsp` (boolean, optional): Include CSP configuration (default: true)

**Example:**
```typescript
{
  "pattern": "jsonScriptTag",
  "framework": "express",
  "includeTests": true,
  "includeCsp": true
}
```

### 4. `validate_implementation`
Validate an implementation against security checklist.

**Parameters:**
- `code` (string, required): Code to validate

### 5. `generate_csp_config`
Generate Content Security Policy configuration.

**Parameters:**
- `nonces` (boolean, optional): Use nonces for inline scripts (default: true)
- `strictDynamic` (boolean, optional): Use strict-dynamic directive
- `reportUri` (string, optional): URI for CSP violation reports

### 6. `list_patterns`
List all available xcontroller patterns with details.

### 7. `list_anti_patterns`
List common anti-patterns to avoid.

### 8. `get_security_checklist`
Get the complete security checklist.

## Supported Patterns

1. **JSON Script Tag Pattern**: Best for SPAs with medium to large data (1KB - 100KB)
2. **Data Attributes Pattern**: Best for static sites with small data (< 10KB)
3. **Window Global Pattern**: For legacy apps and quick prototyping
4. **API Call Pattern**: For very large data (> 100KB) or maximum security
5. **Framework-Specific Pattern**: For modern frameworks with built-in SSR/SSG

## Security Features

- XSS vulnerability detection
- CSP Level 3 compliance
- Nonce generation for inline scripts
- JSON encoding with proper escaping
- Security header recommendations
- Sensitive data exposure detection

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Watch mode for development
npm run watch
```

## Based On

This MCP server is built on the comprehensive XControllers knowledge base which includes:
- OWASP 2024 security guidelines
- W3C CSP Level 3 specifications
- Production-ready code examples
- Comprehensive test suites
- Framework-specific implementations

## License

MIT
