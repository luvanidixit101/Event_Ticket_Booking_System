from rest_framework import serializers
from apps.bookings.models import Booking
from apps.events.models import Event


class BookingEventSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = ["id", "event_code", "name", "venue", "category", "event_date"]


class BookingUserSummarySerializer(serializers.Serializer):
    id = serializers.IntegerField(read_only=True)
    name = serializers.CharField(read_only=True)
    email = serializers.EmailField(read_only=True)


class BookingSerializer(serializers.ModelSerializer):
    user = BookingUserSummarySerializer(read_only=True)
    event = BookingEventSummarySerializer(read_only=True)
    can_cancel = serializers.BooleanField(read_only=True)

    class Meta:
        model = Booking
        fields = [
            "id",
            "user",
            "event",
            "tickets",
            "ticket_price_at_booking",
            "total_price",
            "booking_date",
            "status",
            "can_cancel",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields


class BookTicketSerializer(serializers.Serializer):
    tickets = serializers.IntegerField(required=True)

    def validate_tickets(self, value: int) -> int:
        if value < 1:
            raise serializers.ValidationError("Please select at least one ticket.")
        return value
