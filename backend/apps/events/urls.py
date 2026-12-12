from django.urls import path, re_path
from apps.bookings.views import BookEventView
from apps.events.views import (
    AddSeatsView,
    EventDetailUpdateDeleteView,
    EventListCreateView,
    EventSearchView,
)

urlpatterns = [
    re_path(r"^$", EventListCreateView.as_view(), name="event-list-create"),
    re_path(r"^search/?$", EventSearchView.as_view(), name="event-search"),
    path("<int:pk>", EventDetailUpdateDeleteView.as_view(), name="event-detail-no-slash"),
    path("<int:pk>/", EventDetailUpdateDeleteView.as_view(), name="event-detail"),
    path("<int:pk>/book", BookEventView.as_view(), name="event-book-no-slash"),
    path("<int:pk>/book/", BookEventView.as_view(), name="event-book"),
    path("<int:pk>/add-seats", AddSeatsView.as_view(), name="event-add-seats-no-slash"),
    path("<int:pk>/add-seats/", AddSeatsView.as_view(), name="event-add-seats"),
]
