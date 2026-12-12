import pytest
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APIClient

User = get_user_model()


@pytest.mark.django_db
class TestAuthViews:
    def setup_method(self):
        self.client = APIClient()

    def test_user_registration_success(self):
        response = self.client.post(
            "/api/auth/register",
            {
                "name": "Jane Doe",
                "email": "jane@example.com",
                "password": "SecurePassword123!",
            },
            format="json",
        )
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["user"]["email"] == "jane@example.com"
        assert response.data["user"]["role"] == "USER"
        assert "password" not in response.data["user"]

    def test_user_registration_duplicate_email_fails(self):
        User.objects.create_user(
            email="jane@example.com",
            name="Jane",
            password="SecurePassword123!",
        )
        response = self.client.post(
            "/api/auth/register",
            {
                "name": "Jane Two",
                "email": "jane@example.com",
                "password": "SecurePassword123!",
            },
            format="json",
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert response.data["success"] is False

    def test_login_success_returns_jwt_tokens(self):
        User.objects.create_user(
            email="jane@example.com",
            name="Jane",
            password="SecurePassword123!",
        )
        response = self.client.post(
            "/api/auth/login",
            {"email": "jane@example.com", "password": "SecurePassword123!"},
            format="json",
        )
        assert response.status_code == status.HTTP_200_OK
        assert "access" in response.data["tokens"]
        assert "refresh" in response.data["tokens"]
        assert response.data["user"]["email"] == "jane@example.com"

    def test_login_invalid_credentials_returns_401(self):
        User.objects.create_user(
            email="jane@example.com",
            name="Jane",
            password="SecurePassword123!",
        )
        response = self.client.post(
            "/api/auth/login",
            {"email": "jane@example.com", "password": "WrongPassword!"},
            format="json",
        )
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_profile_requires_authentication(self):
        response = self.client.get("/api/auth/me")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_profile_returns_authenticated_user(self):
        User.objects.create_user(
            email="jane@example.com",
            name="Jane",
            password="SecurePassword123!",
        )
        login_res = self.client.post(
            "/api/auth/login",
            {"email": "jane@example.com", "password": "SecurePassword123!"},
            format="json",
        )
        access = login_res.data["tokens"]["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        profile_res = self.client.get("/api/auth/me")
        assert profile_res.status_code == status.HTTP_200_OK
        assert profile_res.data["email"] == "jane@example.com"

    def test_logout_blacklists_refresh_token(self):
        User.objects.create_user(
            email="jane@example.com",
            name="Jane",
            password="SecurePassword123!",
        )
        login_res = self.client.post(
            "/api/auth/login",
            {"email": "jane@example.com", "password": "SecurePassword123!"},
            format="json",
        )
        access = login_res.data["tokens"]["access"]
        refresh = login_res.data["tokens"]["refresh"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        logout_res = self.client.post("/api/auth/logout", {"refresh": refresh}, format="json")
        assert logout_res.status_code == status.HTTP_200_OK

        refresh_res = self.client.post("/api/auth/refresh", {"refresh": refresh}, format="json")
        assert refresh_res.status_code == status.HTTP_401_UNAUTHORIZED
