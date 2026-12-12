from django.urls import re_path
from apps.bookings.views import AdminBookingListView, AdminDashboardView

urlpatterns = [
    re_path(r"^dashboard/?$", AdminDashboardView.as_view(), name="admin-dashboard"),
    re_path(r"^bookings/?$", AdminBookingListView.as_view(), name="admin-bookings"),
]
