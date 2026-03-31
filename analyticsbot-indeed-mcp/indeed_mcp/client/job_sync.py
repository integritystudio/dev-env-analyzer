"""
GraphQL client for Indeed Job Sync API
"""

import logging
import requests
from typing import Dict, Any, Optional

logger = logging.getLogger(__name__)


class IndeedJobSyncClient:
    """Client for Indeed Job Sync GraphQL API"""

    def __init__(self, auth_manager):
        """
        Initialize the Job Sync client.

        Args:
            auth_manager: IndeedAuthManager instance for authentication
        """
        self.auth_manager = auth_manager
        self.graphql_url = "https://apis.indeed.com/graphql"

    def _make_graphql_request(self, query: str, variables: Optional[Dict] = None) -> Dict[str, Any]:
        """
        Make a GraphQL request to Indeed API.

        Args:
            query: GraphQL query or mutation string
            variables: Optional variables for the query

        Returns:
            GraphQL response data

        Raises:
            Exception: If request fails or GraphQL returns errors
        """
        access_token = self.auth_manager.get_access_token()

        headers = {
            'Authorization': f'Bearer {access_token}',
            'Content-Type': 'application/json'
        }

        payload = {'query': query}
        if variables:
            payload['variables'] = variables

        try:
            response = requests.post(
                self.graphql_url,
                headers=headers,
                json=payload,
                timeout=30
            )

            response.raise_for_status()
            result = response.json()

            # Check for GraphQL errors
            if 'errors' in result:
                error_messages = [err.get('message', str(err)) for err in result['errors']]
                raise Exception(f"GraphQL errors: {', '.join(error_messages)}")

            return result

        except requests.exceptions.RequestException as e:
            logger.error(f"GraphQL request failed: {e}")
            raise Exception(f"API request failed: {e}")

    def create_job_posting(self, job_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Create a new job posting on Indeed.

        Args:
            job_data: Job posting data structure

        Returns:
            API response with job posting result
        """
        mutation = """
        mutation CreateJobPosting($input: JobsIngestCreateSourcedJobPostingsInput!) {
            jobsIngest {
                createSourcedJobPostings(input: $input) {
                    results {
                        jobPostingId
                        sourceName
                        status
                        errors {
                            message
                            code
                        }
                    }
                }
            }
        }
        """

        variables = {
            "input": {
                "jobPostings": [job_data]
            }
        }

        result = self._make_graphql_request(mutation, variables)
        return result['data']['jobsIngest']['createSourcedJobPostings']

    def update_job_posting(self, job_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Update an existing job posting (uses same mutation as create).

        Args:
            job_data: Job posting data structure

        Returns:
            API response with job posting result

        Note:
            Indeed uses upsert logic - same mutation for create/update
        """
        return self.create_job_posting(job_data)

    def expire_job_posting(self, job_posting_id: str, source_name: str) -> Dict[str, Any]:
        """
        Expire a job posting on Indeed.

        Args:
            job_posting_id: Unique job posting identifier
            source_name: Source name used when creating the job

        Returns:
            API response with expiration result
        """
        mutation = """
        mutation ExpireJobPosting($input: JobsIngestExpireSourcedJobPostingsInput!) {
            jobsIngest {
                expireSourcedJobPostings(input: $input) {
                    results {
                        jobPostingId
                        sourceName
                        status
                        errors {
                            message
                            code
                        }
                    }
                }
            }
        }
        """

        variables = {
            "input": {
                "jobPostings": [
                    {
                        "metadata": {
                            "jobPostingId": job_posting_id,
                            "sourceName": source_name
                        }
                    }
                ]
            }
        }

        result = self._make_graphql_request(mutation, variables)
        return result['data']['jobsIngest']['expireSourcedJobPostings']

    def list_job_postings(self, source_name: Optional[str] = None, limit: int = 50) -> Dict[str, Any]:
        """
        List job postings for the authenticated employer.

        Args:
            source_name: Optional filter by source name
            limit: Maximum number of results (default: 50, max: 100)

        Returns:
            API response with job postings list
        """
        query = """
        query ListJobPostings($sourceName: String, $first: Int) {
            jobsIngest {
                jobPostings(sourceName: $sourceName, first: $first) {
                    edges {
                        node {
                            jobPostingId
                            sourceName
                            title
                            location {
                                city
                                state
                                country
                            }
                            employmentType
                            status
                            createdAt
                            updatedAt
                        }
                    }
                    pageInfo {
                        hasNextPage
                        endCursor
                    }
                }
            }
        }
        """

        variables = {
            "first": limit
        }
        if source_name:
            variables["sourceName"] = source_name

        result = self._make_graphql_request(query, variables)
        return result['data']['jobsIngest']['jobPostings']
