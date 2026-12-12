from datetime import timedelta
from decimal import Decimal
import pytest
from django.utils import timezone
from apps.events.models import Event
from apps.events.services import EventService
from common.exceptions import BusinessLogicError


@pytest.mark.django_db
class TestEventService:
    def test_create_event_sets_available_seats_equal_to_total_seats(self):
        event = EventService.create_event(
            event_code="EVT-SVC-1",
            name="Tech Summit",
            venue="Convention Center",
            category=Event.Category.CONFERENCE,
            description="Annual tech conference",
            event_date=timezone.now() + timedelta(days=10),
            ticket_price=Decimal("1200.00"),
            total_seats=200,
        )
        assert event.total_seats == 200
        assert event.available_seats == 200

    def test_create_event_rejects_duplicate_code(self):
        EventService.create_event(
            event_code="EVT-SVC-DUP",
            name="First",
            venue="Hall 1",
            category=Event.Category.CONCERT,
            description="Desc",
            event_date=timezone.now() + timedelta(days=5),
            ticket_price=Decimal("500.00"),
            total_seats=50,
        )
        with pytest.raises(BusinessLogicError, match="Event code already exists"):
            EventService.create_event(
                event_code="EVT-SVC-DUP",
                name="Second",
                venue="Hall 2",
                category=Event.Category.CONCERT,
                description="Desc",
                event_date=timezone.now() + timedelta(days=6),
                ticket_price=Decimal("500.00"),
                total_seats=50,
            )

    def test_add_seats_increases_total_and_available_seats(self):
        event = EventService.create_event(
            event_code="EVT-SEATS",
            name="Music Fest",
            venue="Stadium",
            category=Event.Category.CONCERT,
            description="Fest",
            event_date=timezone.now() + timedelta(days=5),
            ticket_price=Decimal("500.00"),
            total_seats=100,
        )
        event.available_seats = 20
        event.save()

        updated = EventService.add_seats(event=event, seats=50)
        assert updated.total_seats == 150
        assert updated.available_seats == 70

    def test_add_seats_rejects_non_positive_quantity(self):
        event = EventService.create_event(
            event_code="EVT-SEATS-ERR",
            name="Music Fest",
            venue="Stadium",
            category=Event.Category.CONCERT,
            description="Fest",
            event_date=timezone.now() + timedelta(days=5),
            ticket_price=Decimal("500.00"),
            total_seats=100,
        )
        with pytest.raises(BusinessLogicError):
            EventService.add_seats(event=event, seats=0)
