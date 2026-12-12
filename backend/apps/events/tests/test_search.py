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
class TestEventSearch:
    def setup_method(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="searcher@example.com", name="Searcher", password="Password123!"
        )
        self.client.force_authenticate(user=self.user)

        Event.objects.create(
            event_code="SRCH-1",
            name="Jazz Night",
            venue="Blue Note Mumbai",
            category="Concert",
            description="Jazz",
            event_date=timezone.now() + timedelta(days=2),
            ticket_price=Decimal("400.00"),
            total_seats=50,
            available_seats=50,
        )
        Event.objects.create(
            event_code="SRCH-2",
            name="AI Conference 2026",
            venue="Tech Park Delhi",
            category="Conference",
            description="AI",
            event_date=timezone.now() + timedelta(days=10),
            ticket_price=Decimal("1500.00"),
            total_seats=200,
            available_seats=200,
        )
        Event.objects.create(
            event_code="SRCH-3",
            name="Cricket Finals",
            venue="Wankhede Stadium",
            category="Sports",
            description="Sports",
            event_date=timezone.now() + timedelta(days=5),
            ticket_price=Decimal("800.00"),
            total_seats=500,
            available_seats=500,
        )

    def test_search_by_name_and_venue(self):
        res = self.client.get("/api/events/search?name=Jazz")
        assert res.status_code == status.HTTP_200_OK
        assert res.data["count"] == 1
        assert res.data["results"][0]["event_code"] == "SRCH-1"

        res_venue = self.client.get("/api/events/search?venue=Delhi")
        assert res_venue.status_code == status.HTTP_200_OK
        assert res_venue.data["count"] == 1
        assert res_venue.data["results"][0]["event_code"] == "SRCH-2"

    def test_filter_by_category_and_price_range(self):
        res = self.client.get("/api/events/search?min_price=500&max_price=1000")
        assert res.status_code == status.HTTP_200_OK
        assert res.data["count"] == 1
        assert res.data["results"][0]["event_code"] == "SRCH-3"

        res_cat = self.client.get("/api/events/search?category=Conference")
        assert res_cat.data["count"] == 1
        assert res_cat.data["results"][0]["event_code"] == "SRCH-2"

    def test_sort_by_ticket_price(self):
        res = self.client.get("/api/events/search?ordering=-ticket_price")
        assert res.status_code == status.HTTP_200_OK
        prices = [Decimal(item["ticket_price"]) for item in res.data["results"]]
        assert prices == sorted(prices, reverse=True)
