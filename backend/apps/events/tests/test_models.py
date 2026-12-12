from datetime import timedelta
from decimal import Decimal
import pytest
from django.db import IntegrityError
from django.utils import timezone
from apps.events.models import Event


@pytest.mark.django_db
class TestEventModel:
    def test_create_event_success(self):
        future_date = timezone.now() + timedelta(days=7)
        event = Event.objects.create(
            event_code="EVT-101",
            name="Rock Concert",
            venue="Mumbai Arena",
            category=Event.Category.CONCERT,
            description="Live rock music night.",
            event_date=future_date,
            ticket_price=Decimal("500.00"),
            total_seats=100,
            available_seats=100,
        )
        assert event.event_code == "EVT-101"
        assert event.is_sold_out is False
        assert event.has_started is False

    def test_duplicate_event_code_raises_integrity_error(self):
        future_date = timezone.now() + timedelta(days=7)
        Event.objects.create(
            event_code="EVT-DUP",
            name="Event One",
            venue="Venue A",
            category=Event.Category.CONFERENCE,
            description="Desc",
            event_date=future_date,
            ticket_price=Decimal("250.00"),
            total_seats=50,
            available_seats=50,
        )
        with pytest.raises(IntegrityError):
            Event.objects.create(
                event_code="EVT-DUP",
                name="Event Two",
                venue="Venue B",
                category=Event.Category.SPORTS,
                description="Desc 2",
                event_date=future_date,
                ticket_price=Decimal("300.00"),
                total_seats=60,
                available_seats=60,
            )

    def test_is_sold_out_when_available_seats_zero(self):
        event = Event.objects.create(
            event_code="EVT-SOLD",
            name="Sold Out Show",
            venue="Theatre X",
            category=Event.Category.THEATRE,
            description="Full house",
            event_date=timezone.now() + timedelta(days=3),
            ticket_price=Decimal("400.00"),
            total_seats=10,
            available_seats=0,
        )
        assert event.is_sold_out is True

    def test_has_started_for_past_event(self):
        event = Event.objects.create(
            event_code="EVT-PAST",
            name="Old Event",
            venue="Old Hall",
            category=Event.Category.OTHER,
            description="Already happened",
            event_date=timezone.now() - timedelta(hours=2),
            ticket_price=Decimal("100.00"),
            total_seats=20,
            available_seats=10,
        )
        assert event.has_started is True
