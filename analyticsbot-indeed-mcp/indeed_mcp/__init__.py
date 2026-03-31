"""
Indeed MCP Server Package

Provides Model Context Protocol (MCP) access to Indeed's Job Sync API for recruiters.
"""

__version__ = "1.0.0"

from .server import IndeedMCPServer
from .auth import IndeedAuthManager
from .client import IndeedJobSyncClient

__all__ = ['IndeedMCPServer', 'IndeedAuthManager', 'IndeedJobSyncClient']
