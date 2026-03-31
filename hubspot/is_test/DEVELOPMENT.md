# HubSpot Development Guide

This guide provides comprehensive information for working with this HubSpot project.

## IMPORTANT: MCP Server Usage

**IF THE 'HubSpotDev' MCP SERVER IS INSTALLED USE THE TOOLS BEFORE TRYING TO MANUALLY USE CLI COMMANDS OR BEFORE TRYING TO DO ANYTHING WITH HUBSPOT ASSETS**

## HubSpot Project Information

- The project configuration is in the `hsproject.json` file
- A directory is considered a part of the project if it or a directory above it contains a `hsproject.json` file
- The project src directory is defined in the `srcDir` field in the `hsproject.json`
- The project's platform version is defined in `platformVersion` in the `hsproject.json`
- The `platformVersion` determines what features the project has access to as well as the shape of the configuration files

## npm Packages

### `@hubspot/ui-extensions`

- In the `@hubspot/ui-extensions` npm package, only the component properties defined by the component are valid
- `style` properties are NOT valid

## Component Information

### General Rules

- Component configuration files must end with `-hsmeta.json`
- The `uid` field in the `-hsmeta.json` files must be unique within the project
- The `type` field in the `-hsmeta.json` files defines the type of the component
- Components cannot be in nested subdirectories, only the specified directories in their corresponding component rules
- Example components can be found at https://github.com/HubSpot/hubspot-project-components
  - Directories are split up by platform version: `${platformVersion}/components`
- All component subdirectories must be in the project source directory

### Component Types and Locations

#### app Component
- There can only be ONE `app` component
- Must be in the `app` directory
- If `config.distribution` is set to `marketplace`, the only valid `config.auth.type` value is `oauth`

#### card Component
- Must be in the `app/cards` directory
- The global `window` object is NOT available
- Cannot use `window.fetch` - use `hubspot.fetch` from `@hubspot/ui-extensions` instead
- All URLs called with `hubspot.fetch` must be added to `config.permittedUrls.fetch` array in the `app` component's hsmeta.json
- Only components exported from `@hubspot/ui-extensions` can be used

#### app-event Component
- Must be in the `app/app-events` directory

#### app-object Component
- Must be in the `app/app-objects` directory

#### app-function Component
- Must be in the `app/functions` directory
- NOT available when `config.distribution` is set to `marketplace` in the `app` component

#### settings Component
- There can only be ONE `settings` component
- Must be in the `app/settings` directory
- The global `window` object is NOT available
- Cannot use `window.fetch` - use `hubspot.fetch` from `@hubspot/ui-extensions` instead
- All URLs called with `hubspot.fetch` must be added to `config.permittedUrls.fetch` array in the `app` component's hsmeta.json
- Only components exported from `@hubspot/ui-extensions` can be used
- React Components from `@hubspot/ui-extensions/crm` CANNOT be used

#### scim Component
- There can only be ONE `scim` component
- Must be in the `app/scim` directory

#### webhooks Component
- There can only be ONE `webhooks` component
- Must be in the `app/webhooks` directory

#### workflow-actions Component
- Must be in the `app/workflow-actions` directory

## HubSpot CLI Commands

### General Information
- All commands and subcommands have a `--help` argument for details
- Help output is standard yargs format
- Commands for working with projects are subcommands of `hs project`
- Debugging flag: `--debug` (can be added to any `hs` command)

### Key Commands
- `hs doctor` - Debug problems with CLI installation
- `hs init` - Set up the HubSpot configuration file (required)
- `hs auth` - Authenticate a new account (requires browser and token paste)
- `hs project open` - Open the current project page in browser
- `hs account` - All account management commands are subcommands of this

### Account Management
- All commands for managing HubSpot accounts in the CLI are subcommands of `hs account`

## Development Best Practices

1. **Follow existing patterns** in the codebase
2. **Use proper component structure** based on component `type` in the `-hsmeta.json` file
3. **Ensure configuration files** follow HubSpot naming conventions
4. **Always validate** that components are placed in correct directories
5. **Test thoroughly** before deploying
6. **Review documentation** at https://developers.hubspot.com/docs/apps/developer-platform

## Project Structure

```
is_test/
├── .hscli/              # HubSpot CLI configuration
├── src/                 # Source directory
│   └── app/            # App components
│       ├── cards/      # Card components
│       ├── scim/       # SCIM component
│       ├── settings/   # Settings component
│       └── webhooks/   # Webhooks component
├── hsproject.json      # Project configuration
└── DEVELOPMENT.md      # This file
```

## Additional Resources

- [HubSpot Developer Documentation](https://developers.hubspot.com/)
- [UI Extensions Documentation](https://developers.hubspot.com/docs/apps/developer-platform/add-features/ui-extensibility)
- [App Cards Documentation](https://developers.hubspot.com/docs/apps/developer-platform/add-features/ui-extensibility/app-cards/overview)
- [HubSpot Project Components Examples](https://github.com/HubSpot/hubspot-project-components)
