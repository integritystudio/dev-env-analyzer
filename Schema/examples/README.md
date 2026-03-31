# Examples

This directory contains example configurations and usage demonstrations for the Schema.org MCP Server.

## Files

### claude-desktop-config.json
Example configuration for Claude Desktop. Update the path to match your installation location.

### client-example.ts
A TypeScript example showing how to programmatically interact with the MCP server. This demonstrates:
- Creating an MCP client
- Calling various tools (get_schema_type, search_schemas, etc.)
- Processing responses

## Running the Example

To run the client example:

```bash
# Build the project first
npm run build

# Run the example
npx tsx examples/client-example.ts
```

## Usage Examples

### Example 1: Get Person Schema Type
```typescript
const result = await client.callTool('get_schema_type', {
  typeName: 'Person'
});
```

### Example 2: Search for Article Schemas
```typescript
const result = await client.callTool('search_schemas', {
  query: 'article',
  limit: 5
});
```

### Example 3: Get Type Hierarchy
```typescript
const result = await client.callTool('get_type_hierarchy', {
  typeName: 'NewsArticle'
});
```

### Example 4: Get Type Properties
```typescript
const result = await client.callTool('get_type_properties', {
  typeName: 'Organization',
  includeInherited: true
});
```

### Example 5: Generate JSON-LD Example
```typescript
const result = await client.callTool('generate_example', {
  typeName: 'Recipe',
  properties: {
    name: 'Chocolate Chip Cookies',
    prepTime: 'PT20M',
    cookTime: 'PT15M'
  }
});
```
