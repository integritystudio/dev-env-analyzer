import os
import sentry_sdk


def init_sentry(service_name: str) -> None:
    """Initialize Sentry with the given service name.

    Args:
        service_name: Name of the service to tag events with
    """
    dsn = os.getenv("SENTRY_DSN")
    if not dsn:
        return

    sentry_sdk.init(
        dsn=dsn,
        environment=os.getenv("SENTRY_ENVIRONMENT", "development"),
        before_send=lambda e, h: {**e, "tags": {**e.get("tags", {}), "service": service_name}},
    )
