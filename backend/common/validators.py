"""
Shared validation helpers.
"""
from decimal import Decimal
from django.core.exceptions import ValidationError


def validate_positive_integer(value: int, field_name: str = "value") -> int:
    """Ensure an integer value is strictly positive (>= 1)."""
    if not isinstance(value, int) or isinstance(value, bool) or value < 1:
        raise ValidationError(f"{field_name} must be a whole number of at least 1.")
    return value


def validate_non_negative_decimal(value: Decimal, field_name: str = "price") -> Decimal:
    """Ensure a decimal value is >= 0."""
    if value is None or value < Decimal("0.00"):
        raise ValidationError(f"{field_name} cannot be negative.")
    return value
