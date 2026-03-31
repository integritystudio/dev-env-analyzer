# Changelog

All notable changes to the Indeed MCP Server will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-11-17

### Changed
- Reorganized codebase into modular structure
- Removed redundant auto-generated documentation files
- Improved package structure following Python best practices
- Added proper .gitignore to exclude build artifacts
- Moved MIGRATION.md to docs/ directory
- Created comprehensive main README.md

### Added
- setup.py for package installation
- requirements.txt for dependency management
- LICENSE file (MIT)
- CHANGELOG.md for version tracking
- Comprehensive documentation structure

### Removed
- Auto-generated README_ENHANCED.md files from all directories
- repomix-output.xml files from all directories
- __pycache__ directories from version control

### Fixed
- Package structure now follows Python packaging best practices
- Documentation is properly organized in docs/ directory
- All dependencies clearly documented

## [Pre-1.0.0] - 2025-10-21

### Added
- Initial modular structure migration from monolithic file
- Auth module for OAuth management
- Client module for Indeed API interactions
- Tools module for MCP tool definitions
- Server module for MCP protocol handling
- Test suite with automated and interactive tests
- Documentation guides for setup and quick start
