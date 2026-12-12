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
class TestEventViews:
    def setup_method(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="user@example.com", name="Regular User", password="Password123!"
        )
        self.admin = User.objects.create_superuser(
            email="admin@example.com", name="Admin User", password="Password123!"
        )
        self.future_date = (timezone.now() + timedelta(days=5)).isoformat()
        self.past_date = (timezone.now() - timedelta(days=2)).isoformat()

    def test_admin_can_create_event(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.post(
            "/api/events",
            {
                "event_code": "EVT-API-1",
                "name": "Symphony Night",
                "venue": "Grand Hall",
                "category": "Concert",
                "description": "Classical music evening.",
                "event_date": self.future_date,
                "ticket_price": "750.00",
                "total_seats": 120,
            },
            format="json",
        )
        assert res.status_code == status.HTTP_201_CREATED
        assert res.data["event_code"] == "EVT-API-1"
        assert res.data["available_seats"] == 120

    def test_normal_user_cannot_create_event(self):
        self.client.force_authenticate(user=self.user)
        res = self.client.post(
            "/api/events",
            {
                "event_code": "EVT-API-2",
                "name": "Unauthorized Event",
                "venue": "Hall",
                "category": "Concert",
                "description": "Desc",
                "event_date": self.future_date,
                "ticket_price": "500.00",
                "total_seats": 50,
            },
            format="json",
        )
        assert res.status_code == status.HTTP_403_FORBIDDEN

    def test_upcoming_events_excludes_past_events_by_default(self):
        Event.objects.create(
            event_code="EVT-UP",
            name="Upcoming Show",
            venue="Arena",
            category="Concert",
            description="Future",
            event_date=timezone.now() + timedelta(days=3),
            ticket_price=Decimal("500.00"),
            total_seats=50,
            available_seats=50,
        )
        Event.objects.create(
            event_code="EVT-OLD",
            name="Past Show",
            venue="Arena",
            category="Concert",
            description="Past",
            event_date=timezone.now() - timedelta(days=3),
            ticket_price=Decimal("500.00"),
            total_seats=50,
            available_seats=50,
        )
        self.client.force_authenticate(user=self.user)
        res = self.client.get("/api/events")
        assert res.status_code == status.HTTP_200_OK
        names = [item["name"] for item in res.data["results"]]
        assert "Upcoming Show" in names
        assert "Past Show" not in names

    def test_admin_can_update_and_delete_event(self):
        event = Event.objects.create(
            event_code="EVT-UPD",
            name="Original Name",
            venue="Old Venue",
            category="Conference",
            description="Desc",
            event_date=timezone.now() + timedelta(days=4),
            ticket_price=Decimal("300.00"),
            total_seats=40,
            available_seats=40,
        )
        self.client.force_authenticate(user=self.admin)
        upd = self.client.put(
            f"/api/events/{event.id}",
            {
                "event_code": "EVT-UPD",
                "name": "Updated Name",
                "venue": "New Venue",
                "category": "Conference",
                "description": "Updated Desc",
                "event_date": self.future_date,
                "ticket_price": "350.00",
                "total_seats": 40,
            },
            format="json",
        )
        assert upd.status_code == status.HTTP_200_OK
        assert upd.data["name"] == "Updated Name"

        dele = self.client.delete(f"/api/events/{event.id}")
        assert dele.status_code == status.HTTP_200_OK
        assert Event.objects.filter(id=event.id, is_active=True).count() == 0
