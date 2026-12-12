from django.contrib import admin
from apps.events.models import Event


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ("id", "event_code", "name", "category", "venue", "event_date", "ticket_price", "available_seats", "total_seats", "is_active")
    list_filter = ("category", "is_active")
    search_fields = ("event_code", "name", "venue")
    ordering = ("event_date",)
