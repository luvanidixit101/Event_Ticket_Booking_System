from datetime import timedelta
from decimal import Decimal
import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from apps.bookings.models import Booking
from apps.events.models import Event

User = get_user_model()


@pytest.mark.django_db
class TestBookingModel:
    def test_create_booking_record(self):
        user = User.objects.create_user(
            email="buyer@example.com", name="Buyer", password="Password123!"
        )
        event = Event.objects.create(
            event_code="BK-MOD-1",
            name="Test Concert",
            venue="Arena",
            category=Event.Category.CONCERT,
            description="Desc",
            event_date=timezone.now() + timedelta(days=5),
            ticket_price=Decimal("500.00"),
            total_seats=100,
            available_seats=98,
        )
        booking = Booking.objects.create(
            user=user,
            event=event,
            tickets=2,
            ticket_price_at_booking=Decimal("500.00"),
            total_price=Decimal("1000.00"),
            status=Booking.Status.CONFIRMED,
        )
        assert booking.status == Booking.Status.CONFIRMED
        assert booking.total_price == Decimal("1000.00")
        assert booking.can_cancel is True
