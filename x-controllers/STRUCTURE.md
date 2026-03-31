# X-Controllers Project Structure

This document provides a complete overview of the organized directory structure for the X-Controllers project.

## Directory Layout

```
x-controllers/
├── .claude/                                    # Claude Code Configuration
│   ├── agents/
│   │   └── xcontroller-expert.md              # Expert agent for cross-controller patterns
│   ├── commands/
│   │   └── xcontroller.md                     # Slash command definition
│   └── settings.local.json                    # Local permissions configuration
│
├── docs/                                       # Documentation
│   └── knowledge-base/                         # Comprehensive knowledge base
│       ├── cross-controller-agent-summary.md  # Agent capabilities & features
│       ├── cross-controller-code-examples.md  # Production-ready implementations
│       ├── cross-controller-research-report.md # Security & performance research
│       ├── cross-controller-test-examples.md  # Test cases & validation
│       └── xcontroller-knowledge-summary.md   # Quick reference guide
│
├── mcp-server/                                 # Model Context Protocol Server
│   ├── src/                                    # TypeScript source files
│   │   ├── analyzer.ts                         # Security analysis engine
│   │   ├── generators.ts                       # Code generation utilities
│   │   ├── index.ts                            # MCP server entry point
│   │   └── patterns.ts                         # Pattern definitions
│   ├── build/                                  # Compiled JavaScript (gitignored)
│   ├── node_modules/                           # Dependencies (gitignored)
│   ├── .gitignore                              # MCP server ignore rules
│   ├── claude-desktop-config.json              # Claude Desktop integration config
│   ├── INSTALLATION.md                         # MCP server installation guide
│   ├── package.json                            # Node.js project configuration
│   ├── package-lock.json                       # Dependency lock file
│   ├── README.md                               # MCP server documentation
│   ├── README_ENHANCED.md                      # Enhanced documentation
│   └── tsconfig.json                           # TypeScript configuration
│
├── .gitignore                                  # Root-level ignore rules
├── GLOBAL-INSTALLATION.md                      # Global installation guide
├── INDEX.md                                    # Navigation index
├── MIGRATION-COMPLETE.md                       # Migration documentation
├── README.md                                   # Main project README
├── repomix-output.xml                          # Generated repository snapshot
└── STRUCTURE.md                                # This file

```

## Purpose of Each Directory

### /.claude/
Contains Claude Code agent configuration and commands:
- **agents/**: Custom agent definitions with specialized knowledge
- **commands/**: Slash commands for quick agent invocation
- **settings.local.json**: Local permissions and configurations

### /docs/knowledge-base/
Comprehensive documentation on cross-controller patterns:
- **Research Report**: Security best practices, OWASP 2024, CSP Level 3
- **Code Examples**: Production-ready implementations for all major frameworks
- **Test Examples**: Real-world test cases and validation suites
- **Agent Summary**: Agent capabilities and usage examples
- **Knowledge Summary**: Quick reference guide and pattern selection matrix

### /mcp-server/
Model Context Protocol server implementation:
- **src/**: TypeScript source code for security analysis and code generation
- **build/**: Compiled JavaScript output (not tracked in git)
- **node_modules/**: NPM dependencies (not tracked in git)
- Configuration files for TypeScript, Node.js, and Claude Desktop

## File Purposes

### Root Level Documentation

| File | Purpose |
|------|---------|
| README.md | Main project documentation and quick start guide |
| INDEX.md | Navigation index to all documentation |
| STRUCTURE.md | This file - complete project structure reference |
| GLOBAL-INSTALLATION.md | Instructions for global installation |
| MIGRATION-COMPLETE.md | Migration history and notes |
| repomix-output.xml | Generated snapshot of repository (can be regenerated) |

### Knowledge Base Files

| File | Lines | Purpose |
|------|-------|---------|
| cross-controller-research-report.md | 673 | Comprehensive research on security, performance, frameworks |
| cross-controller-code-examples.md | 1,180 | Production implementations for Node.js, PHP, Python, frameworks |
| cross-controller-test-examples.md | 603 | Test cases, security validation, benchmarks |
| cross-controller-agent-summary.md | 455 | Agent capabilities, installation, metrics |
| xcontroller-knowledge-summary.md | 360 | Quick reference, decision matrix, checklists |

### MCP Server Files

| File | Purpose |
|------|---------|
| src/analyzer.ts | XSS vulnerability detection and security analysis |
| src/generators.ts | Secure code generation for various patterns |
| src/index.ts | MCP server implementation and tool definitions |
| src/patterns.ts | Pattern definitions and recommendations |
| README.md | MCP server documentation |
| README_ENHANCED.md | Enhanced documentation with examples |
| INSTALLATION.md | Step-by-step installation instructions |

## Git Ignore Rules

### Root .gitignore
Ignores build artifacts, dependencies, and generated files:
- Build directories: `build/`, `dist/`
- Dependencies: `node_modules/`
- Generated files: `repomix-output.xml`, `*.log`
- OS files: `.DS_Store`, `Thumbs.db`
- IDE files: `.vscode/`, `.idea/`, `*.swp`
- Environment: `.env*`

### MCP Server .gitignore
Additional server-specific ignores:
- Compiled output: `build/`, `dist/`
- Type definitions: `*.d.ts`, `*.d.ts.map`

## Key Dependencies (MCP Server)

- **@modelcontextprotocol/sdk**: MCP server framework
- **express**: Web server framework
- **typescript**: TypeScript compiler
- **zod**: Schema validation
- **cors**: Cross-origin resource sharing

## Usage Patterns

### Accessing Knowledge Base
All documentation is organized in `docs/knowledge-base/`:
```typescript
Read("docs/knowledge-base/cross-controller-research-report.md")
Read("docs/knowledge-base/cross-controller-code-examples.md")
Read("docs/knowledge-base/cross-controller-test-examples.md")
Read("docs/knowledge-base/xcontroller-knowledge-summary.md")
```

### Using the Agent
```bash
# Via slash command
/xcontroller

# Via natural language
"Use the xcontroller-expert agent to analyze my code"
```

### MCP Server Installation
```bash
cd mcp-server
npm install
npm run build
```

## Maintenance Notes

### Regenerating Repository Snapshot
```bash
# If repomix is installed
repomix --output repomix-output.xml
```

### Rebuilding MCP Server
```bash
cd mcp-server
npm run build
```

### Updating Documentation
When updating knowledge base:
1. Edit files in `docs/knowledge-base/`
2. Update version information in affected files
3. Regenerate repository snapshot if needed

## File Sizes Summary

| Category | Size |
|----------|------|
| Documentation (docs/) | ~247KB (3,945 lines) |
| MCP Server Build | ~104KB |
| MCP Server Dependencies | ~49MB |
| Generated Files | ~177KB (repomix-output.xml) |

## Version Information

**Structure Version:** 2.0 (Reorganized)
**Last Updated:** 2025-11-17
**Changes:**
- Moved knowledge base files to `docs/knowledge-base/`
- Removed duplicate `repomix-output.xml` files
- Added root-level `.gitignore`
- Moved `README_ENHANCED.md` from `src/` to `mcp-server/`
- Created comprehensive structure documentation

## Migration from v1.0

### What Changed
1. **Documentation Organization**: All knowledge base files moved to `docs/knowledge-base/`
2. **Reduced Redundancy**: Removed 2 duplicate `repomix-output.xml` files
3. **Better Gitignore**: Added root-level `.gitignore` for build artifacts
4. **Cleaner Structure**: Enhanced documentation moved out of `src/`

### Path Updates Required
If you have references to old paths, update them:
- `cross-controller-*.md` → `docs/knowledge-base/cross-controller-*.md`
- `xcontroller-knowledge-summary.md` → `docs/knowledge-base/xcontroller-knowledge-summary.md`
- `mcp-server/src/README_ENHANCED.md` → `mcp-server/README_ENHANCED.md`

### Agent Configuration
The `.claude/agents/xcontroller-expert.md` file has been updated with new paths automatically.

---

**For navigation help, see:** [INDEX.md](./INDEX.md)
**For project overview, see:** [README.md](./README.md)
