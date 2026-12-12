from django.contrib import admin
from apps.bookings.models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "event", "tickets", "total_price", "status", "booking_date")
    list_filter = ("status",)
    search_fields = ("user__email", "event__event_code", "event__name")
    ordering = ("-booking_date",)
