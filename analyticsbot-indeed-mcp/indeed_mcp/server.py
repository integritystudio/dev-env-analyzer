"""
Indeed MCP Server - Main server implementation
"""

import json
import sys
import logging
import os
from typing import Dict, List, Any, Optional

from .auth import IndeedAuthManager
from .client import IndeedJobSyncClient
from .tools import get_tool_definitions

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[logging.StreamHandler(sys.stderr)]
)
logger = logging.getLogger(__name__)


class IndeedMCPServer:
    """MCP Server for Indeed Employer API"""

    def __init__(self):
        """Initialize the MCP server with Indeed API configuration"""
        # Load credentials from environment
        self.client_id = os.getenv('INDEED_CLIENT_ID')
        self.client_secret = os.getenv('INDEED_CLIENT_SECRET')
        self.source_name = os.getenv('INDEED_SOURCE_NAME', 'default')

        if not self.client_id or not self.client_secret:
            logger.warning("Indeed credentials not found in environment variables")
            logger.warning("Set INDEED_CLIENT_ID and INDEED_CLIENT_SECRET to use this server")

        self.auth_manager: Optional[IndeedAuthManager] = None
        self.job_sync_client: Optional[IndeedJobSyncClient] = None

        if self.client_id and self.client_secret:
            self._initialize_clients()

    def _initialize_clients(self):
        """Initialize Indeed API clients"""
        try:
            self.auth_manager = IndeedAuthManager(self.client_id, self.client_secret)
            self.job_sync_client = IndeedJobSyncClient(self.auth_manager)
            logger.info("Indeed API clients initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize Indeed clients: {e}")

    def get_tools(self) -> List[Dict[str, Any]]:
        """Return list of available MCP tools"""
        return get_tool_definitions()

    def call_tool(self, tool_name: str, arguments: Dict[str, Any]) -> Dict[str, Any]:
        """Execute a tool call and return results"""
        try:
            # Check if clients are initialized
            if not self.job_sync_client and tool_name != "health_check":
                return {
                    "success": False,
                    "error": "Indeed API not configured. Please set INDEED_CLIENT_ID and INDEED_CLIENT_SECRET environment variables."
                }

            if tool_name == "create_job_posting":
                return self._create_job_posting(arguments)
            elif tool_name == "update_job_posting":
                return self._update_job_posting(arguments)
            elif tool_name == "expire_job_posting":
                return self._expire_job_posting(arguments)
            elif tool_name == "list_job_postings":
                return self._list_job_postings(arguments)
            elif tool_name == "health_check":
                return self._health_check()
            else:
                return {
                    "success": False,
                    "error": f"Unknown tool: {tool_name}"
                }
        except Exception as e:
            logger.error(f"Error executing {tool_name}: {e}", exc_info=True)
            return {
                "success": False,
                "error": str(e)
            }

    def _build_job_posting_input(self, args: Dict[str, Any]) -> Dict[str, Any]:
        """Build job posting input for Indeed API"""
        source_name = args.get('source_name', self.source_name)

        job_input = {
            "metadata": {
                "jobPostingId": args['job_posting_id'],
                "sourceName": source_name
            },
            "jobSource": {
                "sourceName": source_name,
                "sourceUrl": args['job_url']
            },
            "hiringOrganization": {
                "name": args['company_name']
            },
            "title": args['title'],
            "description": args['description'],
            "jobLocation": {
                "address": {
                    "addressLocality": args['location'].get('city'),
                    "addressRegion": args['location'].get('state'),
                    "addressCountry": args['location'].get('country', 'US'),
                    "postalCode": args['location'].get('postal_code')
                }
            }
        }

        # Add optional employment type
        if 'employment_type' in args:
            job_input['employmentType'] = args['employment_type']

        # Add optional salary
        if 'salary' in args:
            salary = args['salary']
            job_input['baseSalary'] = {
                "currency": salary.get('currency', 'USD'),
                "value": {
                    "minValue": salary.get('min'),
                    "maxValue": salary.get('max')
                }
            }

        return job_input

    def _create_job_posting(self, args: Dict[str, Any]) -> Dict[str, Any]:
        """Create a new job posting"""
        job_input = self._build_job_posting_input(args)
        result = self.job_sync_client.create_job_posting(job_input)

        if result['results']:
            posting_result = result['results'][0]
            if posting_result.get('errors'):
                return {
                    "success": False,
                    "errors": posting_result['errors']
                }

            return {
                "success": True,
                "job_posting_id": posting_result['jobPostingId'],
                "source_name": posting_result['sourceName'],
                "status": posting_result['status']
            }

        return {
            "success": False,
            "error": "No results returned from API"
        }

    def _update_job_posting(self, args: Dict[str, Any]) -> Dict[str, Any]:
        """Update an existing job posting"""
        # Indeed uses upsert logic
        return self._create_job_posting(args)

    def _expire_job_posting(self, args: Dict[str, Any]) -> Dict[str, Any]:
        """Expire a job posting"""
        job_posting_id = args['job_posting_id']
        source_name = args.get('source_name', self.source_name)

        result = self.job_sync_client.expire_job_posting(job_posting_id, source_name)

        if result['results']:
            posting_result = result['results'][0]
            if posting_result.get('errors'):
                return {
                    "success": False,
                    "errors": posting_result['errors']
                }

            return {
                "success": True,
                "job_posting_id": posting_result['jobPostingId'],
                "status": posting_result['status']
            }

        return {
            "success": False,
            "error": "No results returned from API"
        }

    def _list_job_postings(self, args: Dict[str, Any]) -> Dict[str, Any]:
        """List job postings"""
        source_name = args.get('source_name')
        limit = args.get('limit', 50)

        result = self.job_sync_client.list_job_postings(source_name, limit)

        job_postings = []
        for edge in result.get('edges', []):
            node = edge['node']
            job_postings.append({
                "job_posting_id": node['jobPostingId'],
                "source_name": node['sourceName'],
                "title": node['title'],
                "location": node.get('location'),
                "employment_type": node.get('employmentType'),
                "status": node['status'],
                "created_at": node.get('createdAt'),
                "updated_at": node.get('updatedAt')
            })

        return {
            "success": True,
            "job_postings": job_postings,
            "has_next_page": result['pageInfo']['hasNextPage'],
            "count": len(job_postings)
        }

    def _health_check(self) -> Dict[str, Any]:
        """Check health status"""
        health = {
            "configured": bool(self.client_id and self.client_secret),
            "client_id_set": bool(self.client_id),
            "client_secret_set": bool(self.client_secret),
            "source_name": self.source_name
        }

        if self.auth_manager:
            try:
                # Try to get a token to verify credentials work
                token = self.auth_manager.get_access_token()
                health["token_valid"] = bool(token)
                health["token_expires_at"] = self.auth_manager.token_expires_at.isoformat() if self.auth_manager.token_expires_at else None
            except Exception as e:
                health["token_valid"] = False
                health["error"] = str(e)

        return {
            "success": True,
            "health": health
        }

    def run_stdio(self):
        """Run the MCP server using stdio protocol"""
        logger.info("Starting Indeed MCP Server (stdio)")

        try:
            for line in sys.stdin:
                try:
                    request = json.loads(line.strip())
                    response = self._handle_request(request)
                    print(json.dumps(response), flush=True)
                except json.JSONDecodeError as e:
                    logger.error(f"Invalid JSON: {e}")
                    error_response = {
                        "jsonrpc": "2.0",
                        "error": {"code": -32700, "message": "Parse error"},
                        "id": None
                    }
                    print(json.dumps(error_response), flush=True)
        except KeyboardInterrupt:
            logger.info("Server stopped by user")
        except Exception as e:
            logger.error(f"Server error: {e}", exc_info=True)

    def _handle_request(self, request: Dict[str, Any]) -> Dict[str, Any]:
        """Handle MCP JSON-RPC request"""
        method = request.get("method")
        params = request.get("params", {})
        req_id = request.get("id")

        if method == "tools/list":
            result = {"tools": self.get_tools()}
        elif method == "tools/call":
            tool_name = params.get("name")
            arguments = params.get("arguments", {})
            result = self.call_tool(tool_name, arguments)
        elif method == "initialize":
            result = {
                "protocolVersion": "0.1.0",
                "capabilities": {
                    "tools": {}
                },
                "serverInfo": {
                    "name": "indeed-employer-mcp",
                    "version": "1.0.0"
                }
            }
        else:
            return {
                "jsonrpc": "2.0",
                "error": {"code": -32601, "message": f"Method not found: {method}"},
                "id": req_id
            }

        return {
            "jsonrpc": "2.0",
            "result": result,
            "id": req_id
        }
