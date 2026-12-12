from datetime import timedelta
from decimal import Decimal
import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient
from apps.bookings.models import Booking
from apps.events.models import Event

User = get_user_model()


@pytest.mark.django_db
class TestCancellationWorkflow:
    def setup_method(self):
        self.client = APIClient()
        self.owner = User.objects.create_user(
            email="owner@example.com", name="Owner", password="Password123!"
        )
        self.other = User.objects.create_user(
            email="other@example.com", name="Other", password="Password123!"
        )
        self.event = Event.objects.create(
            event_code="CAN-EVT-1",
            name="Theatre Play",
            venue="City Theatre",
            category=Event.Category.THEATRE,
            description="Play",
            event_date=timezone.now() + timedelta(days=4),
            ticket_price=Decimal("300.00"),
            total_seats=20,
            available_seats=20,
        )

    def test_owner_can_cancel_before_event_starts_and_restores_seats(self):
        self.client.force_authenticate(user=self.owner)
        book_res = self.client.post(
            f"/api/events/{self.event.id}/book", {"tickets": 3}, format="json"
        )
        booking_id = book_res.data["id"]

        self.event.refresh_from_db()
        assert self.event.available_seats == 17

        cancel_res = self.client.post(f"/api/bookings/{booking_id}/cancel")
        assert cancel_res.status_code == status.HTTP_200_OK
        assert cancel_res.data["status"] == "CANCELLED"

        self.event.refresh_from_db()
        assert self.event.available_seats == 20

    def test_duplicate_cancellation_is_rejected(self):
        self.client.force_authenticate(user=self.owner)
        book_res = self.client.post(
            f"/api/events/{self.event.id}/book", {"tickets": 2}, format="json"
        )
        booking_id = book_res.data["id"]

        self.client.post(f"/api/bookings/{booking_id}/cancel")
        dup_res = self.client.post(f"/api/bookings/{booking_id}/cancel")
        assert dup_res.status_code == status.HTTP_400_BAD_REQUEST
        self.event.refresh_from_db()
        assert self.event.available_seats == 20

    def test_unauthorized_user_cannot_cancel_booking(self):
        self.client.force_authenticate(user=self.owner)
        book_res = self.client.post(
            f"/api/events/{self.event.id}/book", {"tickets": 2}, format="json"
        )
        booking_id = book_res.data["id"]

        self.client.force_authenticate(user=self.other)
        cancel_res = self.client.post(f"/api/bookings/{booking_id}/cancel")
        assert cancel_res.status_code == status.HTTP_403_FORBIDDEN
        self.event.refresh_from_db()
        assert self.event.available_seats == 18

    def test_cannot_cancel_after_event_starts(self):
        booking = Booking.objects.create(
            user=self.owner,
            event=self.event,
            tickets=2,
            ticket_price_at_booking=Decimal("300.00"),
            total_price=Decimal("600.00"),
            status=Booking.Status.CONFIRMED,
        )
        self.event.available_seats = 18
        self.event.event_date = timezone.now() - timedelta(minutes=10)
        self.event.save()

        self.client.force_authenticate(user=self.owner)
        cancel_res = self.client.post(f"/api/bookings/{booking.id}/cancel")
        assert cancel_res.status_code == status.HTTP_400_BAD_REQUEST
        self.event.refresh_from_db()
        assert self.event.available_seats == 18
