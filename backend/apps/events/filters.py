import django_filters
from apps.events.models import Event


class EventFilter(django_filters.FilterSet):
    """FilterSet for searching and filtering events."""

    name = django_filters.CharFilter(field_name="name", lookup_expr="icontains")
    venue = django_filters.CharFilter(field_name="venue", lookup_expr="icontains")
    category = django_filters.CharFilter(field_name="category", lookup_expr="iexact")
    start_date = django_filters.DateTimeFilter(field_name="event_date", lookup_expr="gte")
    end_date = django_filters.DateTimeFilter(field_name="event_date", lookup_expr="lte")
    min_price = django_filters.NumberFilter(field_name="ticket_price", lookup_expr="gte")
    max_price = django_filters.NumberFilter(field_name="ticket_price", lookup_expr="lte")

    class Meta:
        model = Event
        fields = ["name", "venue", "category", "start_date", "end_date", "min_price", "max_price"]
