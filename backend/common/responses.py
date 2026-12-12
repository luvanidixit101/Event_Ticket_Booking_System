"""
Standardized API response helpers.
"""
from rest_framework import status
from rest_framework.response import Response


def success_response(data=None, message: str = "Success", status_code: int = status.HTTP_200_OK) -> Response:
    """Return a consistent JSON success response."""
    payload = {
        "success": True,
        "message": message,
    }
    if data is not None:
        payload["data"] = data
    return Response(payload, status=status_code)
