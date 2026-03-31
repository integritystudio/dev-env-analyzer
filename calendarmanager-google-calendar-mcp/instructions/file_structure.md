# Project Directory Structure

## Current Structure (Updated)

```
.
├── AGENTS.md                          # AI agent usage guidelines
├── docker-compose.yml                 # Docker compose configuration
├── Dockerfile                          # Container build configuration
├── docs/                              # Comprehensive documentation
│   ├── advanced-usage.md              # Advanced features guide
│   ├── architecture.md                # System architecture overview
│   ├── authentication.md              # OAuth setup guide
│   ├── deployment.md                  # Deployment instructions
│   ├── development.md                 # Development guide
│   ├── docker.md                      # Docker usage guide
│   ├── llm/                           # LLM-specific documentation
│   │   └── smart-event-detection/     # Smart event detection docs
│   ├── README.md                      # Documentation index
│   └── testing.md                     # Testing guide
├── examples/                          # Usage examples
│   ├── http-client.js                 # HTTP transport example
│   ├── http-with-curl.sh              # cURL usage example
│   └── README.md                      # Examples documentation
├── future_features/                   # Future development plans
│   └── ARCHITECTURE_REDESIGN.md       # Architecture redesign proposals
├── gcp-oauth.keys.example.json        # Example OAuth credentials file
├── gcp-oauth.keys.json                # OAuth credentials (gitignored)
├── instructions/                      # Project guidelines
│   └── file_structure.md              # This file
├── LICENSE                            # MIT license
├── package.json                       # NPM package configuration
├── package-lock.json                  # NPM dependency lock file
├── README.md                          # Main project README
├── repomix-output.xml                 # Codebase analysis output
├── scripts/                           # Build and utility scripts
│   ├── account-manager.js             # Multi-account management
│   ├── build.js                       # esbuild build script
│   ├── dev.js                         # Development helper menu
│   ├── README.md                      # Scripts documentation
│   └── test-docker.sh                 # Docker testing script
├── src/                               # Source code
│   ├── auth/                          # Authentication module
│   │   ├── client.ts                  # OAuth client initialization
│   │   ├── paths.d.ts                 # Path types
│   │   ├── paths.js                   # Token/config path utilities
│   │   ├── README.md                  # Auth module documentation
│   │   ├── server.ts                  # OAuth server implementation
│   │   ├── tokenManager.ts            # Token storage and refresh
│   │   └── utils.ts                   # Auth utility functions
│   ├── auth-server.ts                 # Standalone auth server entry
│   ├── config/                        # Configuration module
│   │   ├── README.md                  # Config documentation
│   │   └── TransportConfig.ts         # Transport configuration
│   ├── handlers/                      # MCP tool handlers
│   │   ├── core/                      # Core handler implementations
│   │   │   ├── BaseToolHandler.ts     # Base handler class
│   │   │   ├── BatchRequestHandler.ts # Batch operations
│   │   │   ├── CreateEventHandler.ts  # Create events
│   │   │   ├── DeleteEventHandler.ts  # Delete events
│   │   │   ├── FreeBusyEventHandler.ts # Free/busy queries
│   │   │   ├── GetCurrentTimeHandler.ts # Current time utility
│   │   │   ├── GetEventHandler.ts     # Get single event
│   │   │   ├── ListCalendarsHandler.ts # List calendars
│   │   │   ├── ListColorsHandler.ts   # List calendar colors
│   │   │   ├── ListEventsHandler.ts   # List events
│   │   │   ├── README.md              # Handlers documentation
│   │   │   ├── RecurringEventHelpers.ts # Recurring event utilities
│   │   │   ├── SearchEventsHandler.ts # Search events
│   │   │   └── UpdateEventHandler.ts  # Update events
│   │   ├── utils/                     # Handler utilities
│   │   │   ├── datetime.ts            # DateTime utilities
│   │   │   └── README.md              # Utils documentation
│   │   ├── README.md                  # Handlers overview
│   │   └── utils.ts                   # Shared handler utilities
│   ├── index.ts                       # Main entry point
│   ├── README.md                      # Source code overview
│   ├── schemas/                       # Zod validation schemas
│   │   ├── README.md                  # Schemas documentation
│   │   └── types.ts                   # Type definitions and validators
│   ├── server.ts                      # MCP server implementation
│   ├── services/                      # Business logic services
│   │   └── conflict-detection/        # Conflict detection service
│   │       ├── config.ts              # Service configuration
│   │       ├── ConflictAnalyzer.ts    # Conflict analysis logic
│   │       ├── ConflictDetectionService.ts # Main service
│   │       ├── EventSimilarityChecker.ts # Similarity detection
│   │       ├── index.ts               # Service exports
│   │       ├── README.md              # Service documentation
│   │       └── types.ts               # Service types
│   ├── tests/                         # Test suites
│   │   ├── integration/               # Integration tests
│   │   │   ├── claude-mcp-integration.test.ts
│   │   │   ├── conflict-detection-integration.test.ts
│   │   │   ├── direct-integration.test.ts
│   │   │   ├── docker-integration.test.ts
│   │   │   ├── openai-mcp-integration.test.ts
│   │   │   ├── README.md
│   │   │   └── test-data-factory.ts
│   │   └── unit/                      # Unit tests
│   │       ├── handlers/              # Handler tests
│   │       ├── schemas/               # Schema validation tests
│   │       ├── services/              # Service tests
│   │       ├── utils/                 # Utility tests
│   │       ├── console-statements.test.ts
│   │       ├── index.test.ts
│   │       └── README.md
│   ├── tools/                         # MCP tools registry
│   │   ├── README.md                  # Tools documentation
│   │   └── registry.ts                # Auto-registration system
│   ├── transports/                    # Communication transports
│   │   ├── http.ts                    # HTTP/SSE transport
│   │   ├── README.md                  # Transport documentation
│   │   └── stdio.ts                   # STDIO transport
│   └── utils/                         # Shared utilities
│       ├── event-id-validator.ts      # Event ID validation
│       ├── field-mask-builder.ts      # Field mask builder
│       └── README.md                  # Utils documentation
├── tsconfig.json                      # TypeScript configuration
├── tsconfig.lint.json                 # TypeScript lint configuration
└── vitest.config.ts                   # Vitest test configuration

22 directories, 80+ files
```

## Key Directories

### `/src`
Main source code with TypeScript implementation:
- **auth**: OAuth 2.0 authentication and token management
- **handlers**: MCP tool implementations (event creation, updates, searches, etc.)
- **schemas**: Zod validation schemas and type definitions
- **services**: Business logic (conflict detection, etc.)
- **tools**: Tool registration and discovery
- **transports**: Communication protocols (stdio for Claude Desktop, HTTP for remote)
- **utils**: Shared utility functions

### `/docs`
Comprehensive documentation:
- Setup guides (authentication, deployment)
- Architecture documentation
- Testing and development guides
- Advanced usage examples

### `/scripts`
Build and development utilities:
- `build.js`: esbuild bundler
- `dev.js`: Interactive development menu
- `account-manager.js`: Multi-account OAuth management

### `/examples`
Working examples demonstrating:
- HTTP transport client usage
- cURL-based API calls

### `/tests`
Test suites organized by type:
- Unit tests for individual components
- Integration tests for end-to-end workflows

## Build Artifacts

The following directories are generated during build and excluded from git:
- `/build`: Compiled JavaScript output (ESM)
- `/node_modules`: NPM dependencies

## Configuration Files

- `tsconfig.json`: Main TypeScript configuration
- `tsconfig.lint.json`: TypeScript linting configuration
- `vitest.config.ts`: Test framework configuration
- `docker-compose.yml`: Multi-container orchestration
- `Dockerfile`: Container build instructions
- `.gitignore`: Version control exclusions

## Environment-Specific Files

- `gcp-oauth.keys.json`: OAuth credentials (gitignored, use example file)
- `~/.config/google-calendar-mcp/tokens.json`: User tokens (created at runtime)

## Notes

- All TypeScript source compiles to ESM in `/build`
- Tests mirror the source structure under `/src/tests`
- Handlers auto-register via the registry system
- The project uses Node 18+ with native ESM modules
