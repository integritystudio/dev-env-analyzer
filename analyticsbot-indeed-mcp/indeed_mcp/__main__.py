#!/usr/bin/env python3
"""
Entry point for Indeed MCP Server when run as a module
"""

from .server import IndeedMCPServer


def main():
    """Main entry point for MCP server"""
    server = IndeedMCPServer()
    server.run_stdio()


if __name__ == "__main__":
    main()
