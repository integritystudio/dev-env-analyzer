# XControllers MCP Server Installation

## Quick Installation

### For Claude Desktop (macOS)

1. Build the server:
```bash
cd /Users/alyshialedlie/code/ISInternal/x-controllers/mcp-server
npm install
npm run build
```

2. Add to Claude Desktop configuration:

Open or create: `~/Library/Application Support/Claude/claude_desktop_config.json`

Add this configuration:
```json
{
  "mcpServers": {
    "xcontrollers": {
      "command": "node",
      "args": [
        "/Users/alyshialedlie/code/ISInternal/x-controllers/mcp-server/build/index.js"
      ]
    }
  }
}
```

3. Restart Claude Desktop

4. Test by asking Claude:
```
Can you list the available xcontroller patterns?
```

## Usage Examples

### Analyze Code for Security Issues
```
Analyze this code for security vulnerabilities:
<script>
  var config = <?php echo json_encode($config); ?>;
</script>
```

### Get Pattern Recommendation
```
I need to pass 50KB of user data from my Express server to my React app. What pattern should I use?
```

### Generate Secure Code
```
Generate secure code using the jsonScriptTag pattern for Express
```

### Validate Implementation
```
Validate this implementation:
[paste your code]
```

## Global Installation (Optional)

To make the MCP server available globally:

```bash
cd /Users/alyshialedlie/code/ISInternal/x-controllers/mcp-server
npm link
```

Then update your Claude Desktop config:
```json
{
  "mcpServers": {
    "xcontrollers": {
      "command": "xcontrollers-mcp"
    }
  }
}
```

## Troubleshooting

### Server Not Found
Check that the path in your config is correct and the server is built:
```bash
ls -la /Users/alyshialedlie/code/ISInternal/x-controllers/mcp-server/build/index.js
```

### Build Errors
Ensure you have Node.js 18+ installed:
```bash
node --version
```

Reinstall dependencies:
```bash
cd /Users/alyshialedlie/code/ISInternal/x-controllers/mcp-server
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Claude Desktop Not Recognizing Server
1. Make sure the JSON config is valid (no trailing commas)
2. Restart Claude Desktop completely
3. Check the Claude Desktop logs for errors

## Next Steps

Once installed, you can use the MCP server to:
1. Audit existing code for security vulnerabilities
2. Get recommendations for data passing patterns
3. Generate production-ready secure code
4. Validate implementations against security checklists
5. Generate CSP configurations

## Documentation

- [README.md](./README.md) - Full documentation
- [Knowledge Base](../README.md) - XControllers knowledge base
- [Code Examples](../cross-controller-code-examples.md) - Implementation examples
