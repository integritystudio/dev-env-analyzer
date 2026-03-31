"""
MCP tool definitions for Indeed Job Sync API
"""

from typing import Dict, List, Any


def get_tool_definitions() -> List[Dict[str, Any]]:
    """
    Get MCP tool definitions for Indeed API.

    Returns:
        List of tool definition dictionaries
    """
    return [
        {
            "name": "create_job_posting",
            "description": "Create a new job posting on Indeed",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "job_posting_id": {
                        "type": "string",
                        "description": "Unique identifier for this job posting in your system"
                    },
                    "title": {
                        "type": "string",
                        "description": "Job title"
                    },
                    "description": {
                        "type": "string",
                        "description": "Full job description (HTML allowed)"
                    },
                    "company_name": {
                        "type": "string",
                        "description": "Company name"
                    },
                    "location": {
                        "type": "object",
                        "properties": {
                            "city": {"type": "string"},
                            "state": {"type": "string"},
                            "country": {"type": "string"},
                            "postal_code": {"type": "string"}
                        },
                        "description": "Job location"
                    },
                    "employment_type": {
                        "type": "string",
                        "enum": ["FULL_TIME", "PART_TIME", "CONTRACT", "TEMPORARY", "INTERNSHIP"],
                        "description": "Type of employment"
                    },
                    "salary": {
                        "type": "object",
                        "properties": {
                            "min": {"type": "number"},
                            "max": {"type": "number"},
                            "currency": {"type": "string", "default": "USD"}
                        },
                        "description": "Salary range (optional)"
                    },
                    "job_url": {
                        "type": "string",
                        "description": "URL to the job posting on your career site"
                    },
                    "source_name": {
                        "type": "string",
                        "description": "Source identifier (defaults to configured value)"
                    }
                },
                "required": ["job_posting_id", "title", "description", "company_name", "location", "job_url"]
            }
        },
        {
            "name": "update_job_posting",
            "description": "Update an existing job posting on Indeed",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "job_posting_id": {
                        "type": "string",
                        "description": "Unique identifier for this job posting"
                    },
                    "title": {
                        "type": "string",
                        "description": "Job title"
                    },
                    "description": {
                        "type": "string",
                        "description": "Full job description (HTML allowed)"
                    },
                    "company_name": {
                        "type": "string",
                        "description": "Company name"
                    },
                    "location": {
                        "type": "object",
                        "properties": {
                            "city": {"type": "string"},
                            "state": {"type": "string"},
                            "country": {"type": "string"},
                            "postal_code": {"type": "string"}
                        },
                        "description": "Job location"
                    },
                    "employment_type": {
                        "type": "string",
                        "enum": ["FULL_TIME", "PART_TIME", "CONTRACT", "TEMPORARY", "INTERNSHIP"],
                        "description": "Type of employment"
                    },
                    "salary": {
                        "type": "object",
                        "properties": {
                            "min": {"type": "number"},
                            "max": {"type": "number"},
                            "currency": {"type": "string", "default": "USD"}
                        },
                        "description": "Salary range (optional)"
                    },
                    "job_url": {
                        "type": "string",
                        "description": "URL to the job posting on your career site"
                    },
                    "source_name": {
                        "type": "string",
                        "description": "Source identifier (must match original)"
                    }
                },
                "required": ["job_posting_id", "title", "description", "company_name", "location", "job_url"]
            }
        },
        {
            "name": "expire_job_posting",
            "description": "Remove/expire a job posting from Indeed",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "job_posting_id": {
                        "type": "string",
                        "description": "Unique identifier for the job posting to expire"
                    },
                    "source_name": {
                        "type": "string",
                        "description": "Source identifier (must match original)"
                    }
                },
                "required": ["job_posting_id"]
            }
        },
        {
            "name": "list_job_postings",
            "description": "List active job postings on Indeed",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "source_name": {
                        "type": "string",
                        "description": "Filter by source name (optional)"
                    },
                    "limit": {
                        "type": "integer",
                        "description": "Maximum number of results to return",
                        "default": 50,
                        "maximum": 100
                    }
                }
            }
        },
        {
            "name": "health_check",
            "description": "Check if Indeed API credentials are configured and valid",
            "inputSchema": {
                "type": "object",
                "properties": {}
            }
        }
    ]
