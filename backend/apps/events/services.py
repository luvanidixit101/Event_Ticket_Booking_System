from decimal import Decimal
from django.db import transaction
from apps.events.models import Event
from common.exceptions import BusinessLogicError


class EventService:
    """Business logic for event creation, updates, deletion, and seat management."""

    @staticmethod
    @transaction.atomic
    def create_event(
        *,
        event_code: str,
        name: str,
        venue: str,
        category: str,
        description: str,
        event_date,
        ticket_price: Decimal,
        total_seats: int,
        image=None,
    ) -> Event:
        cleaned_code = event_code.strip().upper()
        if Event.objects.filter(event_code__iexact=cleaned_code).exists():
            raise BusinessLogicError("Event code already exists.")

        if total_seats < 1:
            raise BusinessLogicError("Total seats must be at least 1.")

        return Event.objects.create(
            event_code=cleaned_code,
            name=name.strip(),
            venue=venue.strip(),
            category=category,
            description=description.strip(),
            event_date=event_date,
            ticket_price=ticket_price,
            total_seats=total_seats,
            available_seats=total_seats,
            image=image,
        )

    @staticmethod
    @transaction.atomic
    def update_event(*, event: Event, data: dict) -> Event:
        locked_event = Event.objects.select_for_update().get(pk=event.pk)

        if "event_code" in data:
            cleaned_code = data["event_code"].strip().upper()
            if Event.objects.filter(event_code__iexact=cleaned_code).exclude(pk=locked_event.pk).exists():
                raise BusinessLogicError("Event code already exists.")
            locked_event.event_code = cleaned_code

        if "total_seats" in data:
            new_total = int(data["total_seats"])
            booked_seats = locked_event.total_seats - locked_event.available_seats
            if new_total < booked_seats:
                raise BusinessLogicError(
                    f"Total seats cannot be less than already booked seats ({booked_seats})."
                )
            locked_event.total_seats = new_total
            locked_event.available_seats = new_total - booked_seats

        for field in ("name", "venue", "category", "description", "event_date", "ticket_price", "image"):
            if field in data:
                value = data[field]
                if isinstance(value, str):
                    value = value.strip()
                setattr(locked_event, field, value)

        locked_event.save()
        return locked_event

    @staticmethod
    @transaction.atomic
    def delete_event(*, event: Event) -> str:
        locked_event = Event.objects.select_for_update().get(pk=event.pk)
        has_bookings = hasattr(locked_event, "bookings") and locked_event.bookings.exists()
        if has_bookings:
            locked_event.is_active = False
            locked_event.save(update_fields=["is_active", "updated_at"])
            return "Event archived successfully while preserving existing booking records."
        locked_event.delete()
        return "Event deleted successfully."

    @staticmethod
    @transaction.atomic
    def add_seats(*, event: Event, seats: int) -> Event:
        if not isinstance(seats, int) or isinstance(seats, bool) or seats < 1:
            raise BusinessLogicError("Seats to add must be a whole number of at least 1.")

        locked_event = Event.objects.select_for_update().get(pk=event.pk)
        locked_event.total_seats += seats
        locked_event.available_seats += seats
        locked_event.save(update_fields=["total_seats", "available_seats", "updated_at"])
        return locked_event
