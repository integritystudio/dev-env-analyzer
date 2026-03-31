"""
OAuth authentication manager for Indeed API
"""

import logging
import requests
from typing import Optional
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)


class IndeedAuthManager:
    """Manages OAuth authentication for Indeed API"""

    def __init__(self, client_id: str, client_secret: str):
        """
        Initialize the authentication manager.

        Args:
            client_id: Indeed OAuth client ID
            client_secret: Indeed OAuth client secret
        """
        self.client_id = client_id
        self.client_secret = client_secret
        self.access_token: Optional[str] = None
        self.token_expires_at: Optional[datetime] = None
        self.oauth_url = "https://apis.indeed.com/oauth/v2/token"

    def get_access_token(self) -> str:
        """
        Get a valid access token, refreshing if necessary.

        Returns:
            Valid OAuth access token

        Raises:
            Exception: If authentication fails
        """
        if self.access_token and self.token_expires_at:
            # Check if token is still valid (with 5 minute buffer)
            if datetime.now() < self.token_expires_at - timedelta(minutes=5):
                return self.access_token

        # Request new token
        return self._request_new_token()

    def _request_new_token(self) -> str:
        """
        Request a new access token from Indeed.

        Returns:
            New OAuth access token

        Raises:
            Exception: If token request fails
        """
        logger.info("Requesting new Indeed OAuth access token")

        try:
            response = requests.post(
                self.oauth_url,
                data={
                    'grant_type': 'client_credentials',
                    'client_id': self.client_id,
                    'client_secret': self.client_secret,
                    'scope': 'employer_access'
                },
                headers={'Content-Type': 'application/x-www-form-urlencoded'}
            )

            response.raise_for_status()
            token_data = response.json()

            self.access_token = token_data['access_token']
            # Indeed tokens expire in 1 hour (3600 seconds)
            expires_in = token_data.get('expires_in', 3600)
            self.token_expires_at = datetime.now() + timedelta(seconds=expires_in)

            logger.info(f"Successfully obtained access token (expires in {expires_in}s)")
            return self.access_token

        except requests.exceptions.RequestException as e:
            logger.error(f"Failed to obtain access token: {e}")
            raise Exception(f"OAuth authentication failed: {e}")
