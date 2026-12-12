"""
Root URL configuration for Event Ticket Booking System.
"""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/auth/", include("apps.accounts.urls")),
    path("api/events", include("apps.events.urls_root")),
    path("api/events/", include("apps.events.urls")),
    path("api/bookings/", include("apps.bookings.urls")),
    path("api/admin/", include("apps.bookings.admin_urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
