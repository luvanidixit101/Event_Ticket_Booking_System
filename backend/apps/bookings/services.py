from decimal import Decimal
from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import NotFound, PermissionDenied

from apps.bookings.models import Booking
from apps.events.models import Event
from common.exceptions import BusinessLogicError

User = get_user_model()


class BookingService:
    """Transactional business logic for ticket booking, cancellation, and admin stats."""

    @staticmethod
    @transaction.atomic
    def book_tickets(*, user, event_id: int, tickets: int) -> Booking:
        if not isinstance(tickets, int) or isinstance(tickets, bool) or tickets < 1:
            raise BusinessLogicError("Please select at least one ticket.")

        try:
            event = Event.objects.select_for_update().get(pk=event_id, is_active=True)
        except Event.DoesNotExist as exc:
            raise NotFound("Event not found.") from exc

        if event.event_date <= timezone.now():
            raise BusinessLogicError("This event has already started.")

        if event.available_seats <= 0:
            raise BusinessLogicError("This event is sold out.")

        if tickets > event.available_seats:
            raise BusinessLogicError("Selected ticket quantity exceeds available seats.")

        unit_price = event.ticket_price
        total_price = (unit_price * Decimal(tickets)).quantize(Decimal("0.01"))

        event.available_seats -= tickets
        event.save(update_fields=["available_seats", "updated_at"])

        return Booking.objects.create(
            user=user,
            event=event,
            tickets=tickets,
            ticket_price_at_booking=unit_price,
            total_price=total_price,
            status=Booking.Status.CONFIRMED,
        )

    @staticmethod
    @transaction.atomic
    def cancel_booking(*, user, booking_id: int) -> Booking:
        try:
            booking = Booking.objects.select_for_update().select_related("event").get(pk=booking_id)
        except Booking.DoesNotExist as exc:
            raise NotFound("Booking not found.") from exc

        if booking.user_id != user.id:
            raise PermissionDenied("You are not authorized to perform this action.")

        if booking.status == Booking.Status.CANCELLED:
            raise BusinessLogicError("This booking cannot be cancelled.")

        if booking.event.event_date <= timezone.now():
            raise BusinessLogicError("This booking cannot be cancelled because the event has already started.")

        event = Event.objects.select_for_update().get(pk=booking.event_id)
        event.available_seats += booking.tickets
        event.save(update_fields=["available_seats", "updated_at"])

        booking.status = Booking.Status.CANCELLED
        booking.save(update_fields=["status", "updated_at"])
        return booking

    @staticmethod
    def get_admin_dashboard_stats() -> dict:
        now = timezone.now()
        active_events = Event.objects.filter(is_active=True)
        return {
            "total_users": User.objects.count(),
            "total_events": active_events.count(),
            "upcoming_events": active_events.filter(event_date__gt=now).count(),
            "total_bookings": Booking.objects.count(),
            "confirmed_bookings": Booking.objects.filter(status=Booking.Status.CONFIRMED).count(),
            "cancelled_bookings": Booking.objects.filter(status=Booking.Status.CANCELLED).count(),
            "sold_out_events": active_events.filter(available_seats=0).count(),
        }
