"""
Observability Agent - GitHub monitoring with MCP servers
Built on top of the research agent pattern
"""

from .agent import send_query, get_activity_text, print_activity

__version__ = "0.1.0"

__all__ = ["send_query", "get_activity_text", "print_activity"]
