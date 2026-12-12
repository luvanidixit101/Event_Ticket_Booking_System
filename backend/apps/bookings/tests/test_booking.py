from datetime import timedelta
from decimal import Decimal
import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient
from apps.events.models import Event

User = get_user_model()


@pytest.mark.django_db
class TestBookingWorkflow:
    def setup_method(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="booker@example.com", name="Booker", password="Password123!"
        )
        self.admin = User.objects.create_superuser(
            email="admin@example.com", name="Admin", password="Password123!"
        )
        self.event = Event.objects.create(
            event_code="BK-EVT-1",
            name="Indie Live",
            venue="Club House",
            category=Event.Category.CONCERT,
            description="Music",
            event_date=timezone.now() + timedelta(days=5),
            ticket_price=Decimal("500.00"),
            total_seats=10,
            available_seats=10,
        )
        self.past_event = Event.objects.create(
            event_code="BK-PAST-1",
            name="Old Concert",
            venue="Old Club",
            category=Event.Category.CONCERT,
            description="Past",
            event_date=timezone.now() - timedelta(hours=3),
            ticket_price=Decimal("500.00"),
            total_seats=10,
            available_seats=10,
        )

    def test_successful_multiple_ticket_booking_and_price_preservation(self):
        self.client.force_authenticate(user=self.user)
        res = self.client.post(
            f"/api/events/{self.event.id}/book", {"tickets": 2}, format="json"
        )
        assert res.status_code == status.HTTP_201_CREATED
        assert res.data["tickets"] == 2
        assert Decimal(res.data["ticket_price_at_booking"]) == Decimal("500.00")
        assert Decimal(res.data["total_price"]) == Decimal("1000.00")
        assert res.data["status"] == "CONFIRMED"

        self.event.refresh_from_db()
        assert self.event.available_seats == 8

        # Admin updates event ticket price; historical booking price must remain 500.00
        self.event.ticket_price = Decimal("900.00")
        self.event.save()
        me_res = self.client.get("/api/bookings/me")
        assert me_res.status_code == status.HTTP_200_OK
        assert Decimal(me_res.data["results"][0]["total_price"]) == Decimal("1000.00")

    def test_zero_and_negative_tickets_rejected(self):
        self.client.force_authenticate(user=self.user)
        for qty in (0, -2):
            res = self.client.post(
                f"/api/events/{self.event.id}/book", {"tickets": qty}, format="json"
            )
            assert res.status_code == status.HTTP_400_BAD_REQUEST
            self.event.refresh_from_db()
            assert self.event.available_seats == 10

    def test_insufficient_seats_rejected(self):
        self.client.force_authenticate(user=self.user)
        res = self.client.post(
            f"/api/events/{self.event.id}/book", {"tickets": 11}, format="json"
        )
        assert res.status_code == status.HTTP_400_BAD_REQUEST
        self.event.refresh_from_db()
        assert self.event.available_seats == 10

    def test_booking_past_event_rejected(self):
        self.client.force_authenticate(user=self.user)
        res = self.client.post(
            f"/api/events/{self.past_event.id}/book", {"tickets": 1}, format="json"
        )
        assert res.status_code == status.HTTP_400_BAD_REQUEST
        self.past_event.refresh_from_db()
        assert self.past_event.available_seats == 10
