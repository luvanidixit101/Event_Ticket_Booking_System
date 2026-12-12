from datetime import timedelta
from decimal import Decimal
from django.core.management.base import BaseCommand
from django.utils import timezone
from apps.events.models import Event


SAMPLE_EVENTS = [
    {
        "event_code": "MUM-CON-001",
        "name": "Arijit Singh Live in Concert",
        "venue": "DY Patil Stadium, Mumbai",
        "category": Event.Category.CONCERT,
        "description": "Experience an unforgettable musical evening with live orchestral arrangements and chart-topping hits under the stars.",
        "days_ahead": 7,
        "ticket_price": Decimal("1499.00"),
        "total_seats": 500,
    },
    {
        "event_code": "BLR-TECH-002",
        "name": "India AI & Cloud Summit 2026",
        "venue": "Bangalore International Exhibition Centre, Bengaluru",
        "category": Event.Category.CONFERENCE,
        "description": "Two-day engineering and product conference featuring keynotes, hands-on workshops, and networking with industry leaders.",
        "days_ahead": 12,
        "ticket_price": Decimal("999.00"),
        "total_seats": 300,
    },
    {
        "event_code": "AMD-SPT-003",
        "name": "T20 Champions Night Clash",
        "venue": "Narendra Modi Stadium, Ahmedabad",
        "category": Event.Category.SPORTS,
        "description": "High-voltage floodlit T20 cricket showdown featuring top national and international stars.",
        "days_ahead": 5,
        "ticket_price": Decimal("750.00"),
        "total_seats": 800,
    },
    {
        "event_code": "DEL-THT-004",
        "name": "Mughal-e-Azam: The Grand Musical",
        "venue": "Jawaharlal Nehru Auditorium, Delhi",
        "category": Event.Category.THEATRE,
        "description": "Critically acclaimed Broadway-style theatrical production with live classical vocals, choreography, and period costumes.",
        "days_ahead": 15,
        "ticket_price": Decimal("600.00"),
        "total_seats": 200,
    },
    {
        "event_code": "HYD-OTH-005",
        "name": "Deccan Food, Art & Culture Carnival",
        "venue": "Hitex Exhibition Center, Hyderabad",
        "category": Event.Category.OTHER,
        "description": "Weekend celebration of regional street food, artisan craft stalls, indie acoustic sets, and stand-up comedy.",
        "days_ahead": 9,
        "ticket_price": Decimal("350.00"),
        "total_seats": 400,
    },
    {
        "event_code": "PUN-CON-006",
        "name": "Sunburn Indie Acoustic Night",
        "venue": "Mahalaxmi Lawns, Pune",
        "category": Event.Category.CONCERT,
        "description": "Open-air sunset acoustic festival with top indie bands, food trucks, and chill zones.",
        "days_ahead": 18,
        "ticket_price": Decimal("499.00"),
        "total_seats": 250,
    },
]


class Command(BaseCommand):
    help = "Seed sample upcoming events into the database (idempotent)."

    def handle(self, *args, **options):
        created_count = 0
        now = timezone.now()
        for item in SAMPLE_EVENTS:
            _, created = Event.objects.get_or_create(
                event_code=item["event_code"],
                defaults={
                    "name": item["name"],
                    "venue": item["venue"],
                    "category": item["category"],
                    "description": item["description"],
                    "event_date": now + timedelta(days=item["days_ahead"]),
                    "ticket_price": item["ticket_price"],
                    "total_seats": item["total_seats"],
                    "available_seats": item["total_seats"],
                },
            )
            if created:
                created_count += 1
        self.stdout.write(self.style.SUCCESS(f"Seeded {created_count} new event(s)."))
