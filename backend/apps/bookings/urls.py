from django.urls import path, re_path
from apps.bookings.views import BookingDetailView, CancelBookingView, MyBookingsView

urlpatterns = [
    re_path(r"^me/?$", MyBookingsView.as_view(), name="my-bookings"),
    path("<int:pk>", BookingDetailView.as_view(), name="booking-detail-no-slash"),
    path("<int:pk>/", BookingDetailView.as_view(), name="booking-detail"),
    path("<int:pk>/cancel", CancelBookingView.as_view(), name="booking-cancel-no-slash"),
    path("<int:pk>/cancel/", CancelBookingView.as_view(), name="booking-cancel"),
]
