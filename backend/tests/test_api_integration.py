from datetime import timedelta
from decimal import Decimal
import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient
from apps.events.models import Event

User = get_user_model()


@pytest.mark.django_db
class TestEndToEndJourneys:
    def setup_method(self):
        self.client = APIClient()
        self.admin = User.objects.create_superuser(
            email="admin@eventpass.com",
            name="Admin",
            password="AdminPassword123!",
        )
        self.future_date = (timezone.now() + timedelta(days=10)).isoformat()

    def _login(self, email: str, password: str) -> str:
        res = self.client.post(
            "/api/auth/login",
            {"email": email, "password": password},
            format="json",
        )
        assert res.status_code == status.HTTP_200_OK
        return res.data["tokens"]["access"]

    def test_journey_a_new_user_full_booking_flow(self):
        # Admin seeds an event
        admin_token = self._login("admin@eventpass.com", "AdminPassword123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {admin_token}")
        ev_res = self.client.post(
            "/api/events",
            {
                "event_code": "JRN-A-1",
                "name": "Coldplay Live",
                "venue": "DY Patil Stadium",
                "category": "Concert",
                "description": "Live concert",
                "event_date": self.future_date,
                "ticket_price": "500.00",
                "total_seats": 100,
            },
            format="json",
        )
        assert ev_res.status_code == status.HTTP_201_CREATED
        event_id = ev_res.data["id"]

        # New user registers and logs in
        self.client.credentials()
        reg_res = self.client.post(
            "/api/auth/register",
            {
                "name": "New User",
                "email": "newuser@example.com",
                "password": "UserPass123!",
            },
            format="json",
        )
        assert reg_res.status_code == status.HTTP_201_CREATED

        user_token = self._login("newuser@example.com", "UserPass123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {user_token}")

        # Browse events & view details
        list_res = self.client.get("/api/events")
        assert list_res.status_code == status.HTTP_200_OK
        assert list_res.data["count"] == 1

        det_res = self.client.get(f"/api/events/{event_id}")
        assert det_res.status_code == status.HTTP_200_OK
        assert det_res.data["available_seats"] == 100

        # Book 2 tickets
        book_res = self.client.post(f"/api/events/{event_id}/book", {"tickets": 2}, format="json")
        assert book_res.status_code == status.HTTP_201_CREATED
        assert Decimal(book_res.data["total_price"]) == Decimal("1000.00")
        assert book_res.data["status"] == "CONFIRMED"

        # Check My Bookings
        my_res = self.client.get("/api/bookings/me")
        assert my_res.status_code == status.HTTP_200_OK
        assert my_res.data["count"] == 1

    def test_journey_b_c_search_book_and_cancel(self):
        user = User.objects.create_user(
            email="existing@example.com", name="Existing", password="UserPass123!"
        )
        event = Event.objects.create(
            event_code="JRN-BC-1",
            name="Tech Expo 2026",
            venue="Bangalore Center",
            category=Event.Category.CONFERENCE,
            description="Expo",
            event_date=timezone.now() + timedelta(days=12),
            ticket_price=Decimal("1000.00"),
            total_seats=50,
            available_seats=50,
        )
        token = self._login("existing@example.com", "UserPass123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

        search_res = self.client.get("/api/events/search?name=Tech&category=Conference&min_price=500")
        assert search_res.status_code == status.HTTP_200_OK
        assert search_res.data["count"] == 1

        book_res = self.client.post(f"/api/events/{event.id}/book", {"tickets": 4}, format="json")
        assert book_res.status_code == status.HTTP_201_CREATED
        booking_id = book_res.data["id"]

        event.refresh_from_db()
        assert event.available_seats == 46

        cancel_res = self.client.post(f"/api/bookings/{booking_id}/cancel")
        assert cancel_res.status_code == status.HTTP_200_OK
        assert cancel_res.data["status"] == "CANCELLED"

        event.refresh_from_db()
        assert event.available_seats == 50

    def test_journey_d_e_f_g_admin_workflows_and_authorization(self):
        normal_user = User.objects.create_user(
            email="normal@example.com", name="Normal", password="UserPass123!"
        )

        # Journey G: Normal user receives 403 on admin endpoints
        user_token = self._login("normal@example.com", "UserPass123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {user_token}")
        assert self.client.get("/api/admin/dashboard").status_code == status.HTTP_403_FORBIDDEN
        assert self.client.get("/api/admin/bookings").status_code == status.HTTP_403_FORBIDDEN
        assert (
            self.client.post(
                "/api/events",
                {
                    "event_code": "FORBID",
                    "name": "X",
                    "venue": "Y",
                    "category": "Other",
                    "description": "Z",
                    "event_date": self.future_date,
                    "ticket_price": "100.00",
                    "total_seats": 10,
                },
                format="json",
            ).status_code
            == status.HTTP_403_FORBIDDEN
        )

        # Journey D: Admin creates event and checks dashboard
        admin_token = self._login("admin@eventpass.com", "AdminPassword123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {admin_token}")

        dash_res = self.client.get("/api/admin/dashboard")
        assert dash_res.status_code == status.HTTP_200_OK
        assert dash_res.data["total_users"] == 2

        create_res = self.client.post(
            "/api/events",
            {
                "event_code": "ADM-1",
                "name": "Championship",
                "venue": "Stadium",
                "category": "Sports",
                "description": "Finals",
                "event_date": self.future_date,
                "ticket_price": "500.00",
                "total_seats": 100,
            },
            format="json",
        )
        assert create_res.status_code == status.HTTP_201_CREATED
        event_id = create_res.data["id"]

        # Journey E: Admin updates event
        upd_res = self.client.put(
            f"/api/events/{event_id}",
            {
                "event_code": "ADM-1",
                "name": "Grand Championship",
                "venue": "National Stadium",
                "category": "Sports",
                "description": "Updated Finals",
                "event_date": self.future_date,
                "ticket_price": "650.00",
                "total_seats": 100,
            },
            format="json",
        )
        assert upd_res.status_code == status.HTTP_200_OK
        assert upd_res.data["name"] == "Grand Championship"

        # Journey F: Admin adds seats
        seats_res = self.client.post(f"/api/events/{event_id}/add-seats", {"seats": 50}, format="json")
        assert seats_res.status_code == status.HTTP_200_OK
        assert seats_res.data["total_seats"] == 150
        assert seats_res.data["available_seats"] == 150
