from django.urls import re_path
from apps.events.views import EventListCreateView

urlpatterns = [
    re_path(r"^$", EventListCreateView.as_view(), name="event-list-create-root"),
]
