from decimal import Decimal
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone


class Event(models.Model):
    """Represents a bookable event with seat inventory."""

    class Category(models.TextChoices):
        CONCERT = "Concert", "Concert"
        CONFERENCE = "Conference", "Conference"
        SPORTS = "Sports", "Sports"
        THEATRE = "Theatre", "Theatre"
        OTHER = "Other", "Other"

    event_code = models.CharField(max_length=50, unique=True, db_index=True)
    name = models.CharField(max_length=255, db_index=True)
    venue = models.CharField(max_length=255, db_index=True)
    category = models.CharField(max_length=30, choices=Category.choices, db_index=True)
    description = models.TextField()
    event_date = models.DateTimeField(db_index=True)
    ticket_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    total_seats = models.PositiveIntegerField()
    available_seats = models.PositiveIntegerField()
    image = models.ImageField(upload_to="events/", null=True, blank=True)
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["event_date"]
        indexes = [
            models.Index(fields=["is_active", "event_date"]),
            models.Index(fields=["category", "event_date"]),
        ]

    def __str__(self) -> str:
        return f"{self.name} [{self.event_code}]"

    @property
    def is_sold_out(self) -> bool:
        return self.available_seats <= 0

    @property
    def has_started(self) -> bool:
        return self.event_date <= timezone.now()
