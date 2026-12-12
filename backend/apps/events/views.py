from django.shortcuts import get_object_or_404
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import generics, status
from rest_framework.filters import OrderingFilter
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminRole
from apps.events.filters import EventFilter
from apps.events.models import Event
from apps.events.serializers import AddSeatsSerializer, EventSerializer, EventWriteSerializer
from apps.events.services import EventService


class EventListCreateView(generics.ListCreateAPIView):
    """
    GET /api/events: List upcoming active events (or all active events if include_past=true).
    POST /api/events: Create a new event (Admin only).
    """

    serializer_class = EventSerializer
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = EventFilter
    ordering_fields = ["event_date", "ticket_price", "created_at"]
    ordering = ["event_date"]

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAuthenticated(), IsAdminRole()]
        return [IsAuthenticated()]

    def get_queryset(self):
        qs = Event.objects.filter(is_active=True)
        include_past = self.request.query_params.get("include_past", "").lower() == "true"
        if not include_past:
            qs = qs.filter(event_date__gt=timezone.now())
        return qs

    def create(self, request, *args, **kwargs):
        serializer = EventWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        event = EventService.create_event(**serializer.validated_data)
        return Response(EventSerializer(event).data, status=status.HTTP_201_CREATED)


class EventSearchView(generics.ListAPIView):
    """
    GET /api/events/search: Search and filter upcoming active events.
    """

    serializer_class = EventSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = EventFilter
    ordering_fields = ["event_date", "ticket_price", "created_at"]
    ordering = ["event_date"]

    def get_queryset(self):
        qs = Event.objects.filter(is_active=True)
        include_past = self.request.query_params.get("include_past", "").lower() == "true"
        if not include_past:
            qs = qs.filter(event_date__gt=timezone.now())
        return qs


class EventDetailUpdateDeleteView(APIView):
    """
    GET /api/events/:id: Retrieve event details.
    PUT/PATCH /api/events/:id: Update event (Admin only).
    DELETE /api/events/:id: Delete or soft-delete event (Admin only).
    """

    def get_permissions(self):
        if self.request.method in ("PUT", "PATCH", "DELETE"):
            return [IsAuthenticated(), IsAdminRole()]
        return [IsAuthenticated()]

    def get(self, request, pk):
        event = get_object_or_404(Event, pk=pk, is_active=True)
        return Response(EventSerializer(event).data, status=status.HTTP_200_OK)

    def put(self, request, pk):
        event = get_object_or_404(Event, pk=pk, is_active=True)
        serializer = EventWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        updated = EventService.update_event(event=event, data=serializer.validated_data)
        return Response(EventSerializer(updated).data, status=status.HTTP_200_OK)

    def patch(self, request, pk):
        event = get_object_or_404(Event, pk=pk, is_active=True)
        serializer = EventWriteSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        updated = EventService.update_event(event=event, data=serializer.validated_data)
        return Response(EventSerializer(updated).data, status=status.HTTP_200_OK)

    def delete(self, request, pk):
        event = get_object_or_404(Event, pk=pk, is_active=True)
        message = EventService.delete_event(event=event)
        return Response({"success": True, "message": message}, status=status.HTTP_200_OK)


class AddSeatsView(APIView):
    """
    POST /api/events/:id/add-seats: Add seats to an existing event (Admin only).
    """

    permission_classes = [IsAuthenticated, IsAdminRole]

    def post(self, request, pk):
        event = get_object_or_404(Event, pk=pk, is_active=True)
        serializer = AddSeatsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        updated = EventService.add_seats(event=event, seats=serializer.validated_data["seats"])
        return Response(EventSerializer(updated).data, status=status.HTTP_200_OK)
