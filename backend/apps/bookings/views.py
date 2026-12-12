from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminRole
from apps.bookings.models import Booking
from apps.bookings.permissions import IsBookingOwnerOrAdmin
from apps.bookings.serializers import BookingSerializer, BookTicketSerializer
from apps.bookings.services import BookingService


class BookEventView(APIView):
    """POST /api/events/:id/book: Book tickets for an event."""

    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        serializer = BookTicketSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking = BookingService.book_tickets(
            user=request.user,
            event_id=pk,
            tickets=serializer.validated_data["tickets"],
        )
        return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)


class MyBookingsView(generics.ListAPIView):
    """GET /api/bookings/me: List the logged-in user's bookings."""

    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = Booking.objects.filter(user=self.request.user).select_related("user", "event")
        booking_status = self.request.query_params.get("status")
        if booking_status in (Booking.Status.CONFIRMED, Booking.Status.CANCELLED):
            qs = qs.filter(status=booking_status)
        return qs


class BookingDetailView(APIView):
    """GET /api/bookings/:id: Retrieve a specific booking."""

    permission_classes = [IsAuthenticated, IsBookingOwnerOrAdmin]

    def get(self, request, pk):
        booking = get_object_or_404(Booking.objects.select_related("user", "event"), pk=pk)
        self.check_object_permissions(request, booking)
        return Response(BookingSerializer(booking).data, status=status.HTTP_200_OK)


class CancelBookingView(APIView):
    """POST /api/bookings/:id/cancel: Cancel a booking (owner only)."""

    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        booking = BookingService.cancel_booking(user=request.user, booking_id=pk)
        return Response(BookingSerializer(booking).data, status=status.HTTP_200_OK)


class AdminDashboardView(APIView):
    """GET /api/admin/dashboard: Aggregate statistics for admin overview."""

    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        stats = BookingService.get_admin_dashboard_stats()
        return Response(stats, status=status.HTTP_200_OK)


class AdminBookingListView(generics.ListAPIView):
    """GET /api/admin/bookings: List and filter all bookings (Admin only)."""

    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get_queryset(self):
        qs = Booking.objects.all().select_related("user", "event")
        booking_id = self.request.query_params.get("booking_id")
        booking_status = self.request.query_params.get("status")
        event_id = self.request.query_params.get("event_id")

        if booking_id and booking_id.isdigit():
            qs = qs.filter(id=int(booking_id))
        if booking_status in (Booking.Status.CONFIRMED, Booking.Status.CANCELLED):
            qs = qs.filter(status=booking_status)
        if event_id and event_id.isdigit():
            qs = qs.filter(event_id=int(event_id))
        return qs
