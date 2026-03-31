# HubSpot Development Projects

This directory contains HubSpot application projects and configurations.

## Directory Structure

```
hubspot/
├── .gitignore              # Git ignore patterns for sensitive files
├── README.md               # This file
├── repomix-output.xml      # Project codebase snapshot
└── is_test/                # HubSpot test application project
    ├── .gitignore          # Project-specific ignore patterns
    ├── .hscli/             # HubSpot CLI configuration (gitignored)
    ├── package.json        # Shared dependencies
    ├── hsproject.json      # Project configuration
    ├── DEVELOPMENT.md      # Development guide and best practices
    └── src/                # Source code
        └── app/            # Application components
            ├── app-hsmeta.json      # App configuration
            ├── cards/               # Card UI components
            ├── scim/                # SCIM integration
            ├── settings/            # Settings UI
            └── webhooks/            # Webhook configurations
```

## Projects

### is_test

A HubSpot private application demonstrating UI extensibility features.

**Platform Version:** 2025.2

**Features:**
- App cards for CRM contact records
- Settings page for app configuration
- SCIM integration support
- Webhook subscriptions for contact events

**Key Files:**
- `hsproject.json` - Project configuration
- `DEVELOPMENT.md` - Comprehensive development guide
- `src/app/app-hsmeta.json` - App metadata and permissions

## Getting Started

### Prerequisites

1. Install HubSpot CLI:
   ```bash
   npm install -g @hubspot/cli
   ```

2. Authenticate with HubSpot:
   ```bash
   cd is_test
   hs init
   hs auth
   ```

### Development Workflow

1. Navigate to the project:
   ```bash
   cd is_test
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Deploy to HubSpot:
   ```bash
   hs project upload
   ```

4. Open project in browser:
   ```bash
   hs project open
   ```

### Using MCP Server (Recommended)

If you have the 'HubSpotDev' MCP Server installed, use the MCP tools instead of manual CLI commands for better integration and error handling.

## Documentation

- **is_test/DEVELOPMENT.md** - Detailed development guide with component rules and CLI commands
- [HubSpot Developer Docs](https://developers.hubspot.com/)
- [UI Extensions Documentation](https://developers.hubspot.com/docs/apps/developer-platform/add-features/ui-extensibility)

## Security Notes

- Configuration files with credentials are gitignored
- Never commit `.hscli/config.yml` or `*.hubspot.config.yml` files
- Access tokens are stored in `.hscli/` directory
- Review `.gitignore` before committing changes

## Project Configuration

Each project contains:
- `hsproject.json` - Defines project name, source directory, and platform version
- `.hscli/config.yml` - HubSpot CLI authentication (gitignored)
- Component metadata files ending in `-hsmeta.json`

## Component Types

The `is_test` project includes:

- **app** - Main application configuration with auth and permissions
- **card** - UI components displayed in CRM records
- **settings** - Configuration interface for the app
- **scim** - SCIM protocol integration for user provisioning
- **webhooks** - Event subscriptions and handlers

## Additional Resources

- [HubSpot Project Components Examples](https://github.com/HubSpot/hubspot-project-components)
- [App Cards Documentation](https://developers.hubspot.com/docs/apps/developer-platform/add-features/ui-extensibility/app-cards/overview)
- [Webhooks Documentation](https://developers.hubspot.com/docs/api/webhooks)

## Troubleshooting

Run HubSpot CLI diagnostics:
```bash
hs doctor
```

Check authentication status:
```bash
hs account list
```

View detailed command help:
```bash
hs project --help
```
