from decimal import Decimal
from rest_framework import serializers
from apps.events.models import Event


class EventSerializer(serializers.ModelSerializer):
    """Read serializer for Event objects."""

    is_sold_out = serializers.BooleanField(read_only=True)
    has_started = serializers.BooleanField(read_only=True)

    class Meta:
        model = Event
        fields = [
            "id",
            "event_code",
            "name",
            "venue",
            "category",
            "description",
            "event_date",
            "ticket_price",
            "total_seats",
            "available_seats",
            "image",
            "is_sold_out",
            "has_started",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "available_seats", "is_sold_out", "has_started", "created_at", "updated_at"]


class EventWriteSerializer(serializers.Serializer):
    """Validates event creation and update payloads."""

    event_code = serializers.CharField(max_length=50, required=True, allow_blank=False)
    name = serializers.CharField(max_length=255, required=True, allow_blank=False)
    venue = serializers.CharField(max_length=255, required=True, allow_blank=False)
    category = serializers.ChoiceField(choices=Event.Category.choices, required=True)
    description = serializers.CharField(required=True, allow_blank=False)
    event_date = serializers.DateTimeField(required=True)
    ticket_price = serializers.DecimalField(
        max_digits=10, decimal_places=2, min_value=Decimal("0.00"), required=True
    )
    total_seats = serializers.IntegerField(min_value=1, required=True)
    image = serializers.ImageField(required=False, allow_null=True)


class AddSeatsSerializer(serializers.Serializer):
    """Validates seat addition payload."""

    seats = serializers.IntegerField(min_value=1, required=True)
