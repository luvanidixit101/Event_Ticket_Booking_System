from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from decimal import Decimal
import pytest
from django.contrib.auth import get_user_model
from django.db import close_old_connections
from django.utils import timezone
from apps.bookings.models import Booking
from apps.bookings.services import BookingService
from apps.events.models import Event

User = get_user_model()


@pytest.mark.django_db(transaction=True)
class TestConcurrentBookings:
    def test_concurrent_bookings_never_oversell_seats(self):
        user1 = User.objects.create_user(
            email="c1@example.com", name="User 1", password="Password123!"
        )
        user2 = User.objects.create_user(
            email="c2@example.com", name="User 2", password="Password123!"
        )
        event = Event.objects.create(
            event_code="CONC-1",
            name="Limited Event",
            venue="Small Hall",
            category=Event.Category.CONCERT,
            description="Only 3 seats",
            event_date=timezone.now() + timedelta(days=5),
            ticket_price=Decimal("500.00"),
            total_seats=3,
            available_seats=3,
        )

        def attempt_book(user):
            close_old_connections()
            try:
                return BookingService.book_tickets(user=user, event_id=event.id, tickets=2)
            except Exception:
                return None
            finally:
                close_old_connections()

        with ThreadPoolExecutor(max_workers=2) as executor:
            results = list(executor.map(attempt_book, [user1, user2]))

        successful = [r for r in results if r is not None]
        event.refresh_from_db()

        assert len(successful) == 1
        assert event.available_seats == 1
        assert Booking.objects.filter(event=event, status=Booking.Status.CONFIRMED).count() == 1
