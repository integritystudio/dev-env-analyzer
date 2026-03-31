# API Documentation

The Schema.org MCP Server provides five main tools for working with schema.org vocabulary.

## Available Tools

### 1. get_schema_type

Get detailed information about a specific schema.org type.

**Parameters:**
- `typeName` (string, required): The name of the schema.org type (e.g., "Person", "Organization", "Article")

**Example:**
```json
{
  "typeName": "Person"
}
```

**Response:**
```json
{
  "name": "Person",
  "description": "A person (alive, dead, undead, or fictional).",
  "id": "schema:Person",
  "type": "rdfs:Class",
  "superTypes": [
    {
      "name": "Thing",
      "id": "schema:Thing"
    }
  ],
  "url": "https://schema.org/Person"
}
```

### 2. search_schemas

Search for schema.org types by keyword.

**Parameters:**
- `query` (string, required): Search query to find relevant schema types
- `limit` (number, optional): Maximum number of results to return (default: 10, max: 100)

**Example:**
```json
{
  "query": "article",
  "limit": 5
}
```

**Response:**
```json
[
  {
    "name": "Article",
    "description": "An article, such as a news article or piece of investigative report...",
    "id": "schema:Article",
    "url": "https://schema.org/Article"
  },
  {
    "name": "NewsArticle",
    "description": "A NewsArticle is an article whose content reports news...",
    "id": "schema:NewsArticle",
    "url": "https://schema.org/NewsArticle"
  }
]
```

### 3. get_type_hierarchy

Get the inheritance hierarchy for a schema.org type, including parent and child types.

**Parameters:**
- `typeName` (string, required): The name of the schema.org type

**Example:**
```json
{
  "typeName": "NewsArticle"
}
```

**Response:**
```json
{
  "name": "NewsArticle",
  "id": "schema:NewsArticle",
  "parents": [
    {
      "name": "Article",
      "id": "schema:Article"
    }
  ],
  "children": [
    {
      "name": "AnalysisNewsArticle",
      "id": "schema:AnalysisNewsArticle"
    },
    {
      "name": "OpinionNewsArticle",
      "id": "schema:OpinionNewsArticle"
    }
  ]
}
```

### 4. get_type_properties

Get all properties available for a schema.org type.

**Parameters:**
- `typeName` (string, required): The name of the schema.org type
- `includeInherited` (boolean, optional): Include properties inherited from parent types (default: true)

**Example:**
```json
{
  "typeName": "Organization",
  "includeInherited": true
}
```

**Response:**
```json
[
  {
    "name": "name",
    "description": "The name of the item.",
    "id": "schema:name",
    "expectedTypes": ["Text"],
    "inheritedFrom": "Thing"
  },
  {
    "name": "address",
    "description": "Physical address of the item.",
    "id": "schema:address",
    "expectedTypes": ["PostalAddress", "Text"]
  }
]
```

### 5. generate_example

Generate an example JSON-LD structure for a schema.org type.

**Parameters:**
- `typeName` (string, required): The name of the schema.org type
- `properties` (object, optional): Custom properties to include in the example

**Example:**
```json
{
  "typeName": "Recipe",
  "properties": {
    "name": "Chocolate Chip Cookies",
    "prepTime": "PT20M",
    "cookTime": "PT15M",
    "recipeYield": "24 cookies"
  }
}
```

**Response:**
```json
{
  "@context": "https://schema.org",
  "@type": "Recipe",
  "name": "Chocolate Chip Cookies",
  "description": "Example description",
  "url": "https://example.com",
  "prepTime": "PT20M",
  "cookTime": "PT15M",
  "recipeYield": "24 cookies"
}
```

## Error Handling

All tools return proper error messages for:
- Invalid type names
- Empty or invalid queries
- Non-existent schema types
- Invalid parameter types

**Example Error:**
```json
{
  "error": "Type 'NonExistentType' not found in schema.org"
}
```
