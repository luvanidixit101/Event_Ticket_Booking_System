"""
Shared utility functions.
"""
from django.utils import timezone


def is_event_in_past(event_date) -> bool:
    """Return True if the event date/time is at or before the current UTC time."""
    if event_date is None:
        return False
    return event_date <= timezone.now()
