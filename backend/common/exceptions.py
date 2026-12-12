"""
Centralized custom exception handling and application exceptions.
"""
import logging
from rest_framework import status
from rest_framework.exceptions import APIException
from rest_framework.response import Response
from rest_framework.views import exception_handler

logger = logging.getLogger(__name__)


class BusinessLogicError(APIException):
    """Base exception for domain/business rule violations."""

    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "A business rule validation error occurred."
    default_code = "business_error"


class ConflictError(APIException):
    """Exception for resource conflict (e.g., duplicate code or insufficient seats)."""

    status_code = status.HTTP_409_CONFLICT
    default_detail = "Resource conflict."
    default_code = "conflict"


def custom_exception_handler(exc, context):
    """
    Wrap DRF's default exception handler so raw database errors or
    unexpected exceptions never leak stack traces to API consumers.
    """
    response = exception_handler(exc, context)

    if response is not None:
        message = _extract_error_message(response.data)
        response.data = {
            "success": False,
            "message": message,
            "errors": response.data if isinstance(response.data, dict) else {"detail": response.data},
        }
        return response

    logger.exception("Unhandled server exception", exc_info=exc)
    return Response(
        {
            "success": False,
            "message": "An unexpected error occurred. Please try again later.",
            "errors": {},
        },
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )


def _extract_error_message(data) -> str:
    """Extract a clean, user-friendly top-level message from DRF error payloads."""
    if isinstance(data, dict):
        if "detail" in data:
            return str(data["detail"])
        for key, value in data.items():
            if isinstance(value, list) and value:
                return f"{value[0]}" if key == "non_field_errors" else f"{key}: {value[0]}"
            if isinstance(value, str):
                return value
    if isinstance(data, list) and data:
        return str(data[0])
    return "Validation error."
