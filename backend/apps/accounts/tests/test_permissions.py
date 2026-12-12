import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIRequestFactory
from apps.accounts.permissions import IsAdminRole

User = get_user_model()


@pytest.mark.django_db
class TestAccountPermissions:
    def setup_method(self):
        self.factory = APIRequestFactory()
        self.permission = IsAdminRole()

    def test_admin_user_has_permission(self):
        admin = User.objects.create_superuser(
            email="admin@example.com",
            name="Admin",
            password="AdminPassword123!",
        )
        request = self.factory.get("/")
        request.user = admin
        assert self.permission.has_permission(request, None) is True

    def test_normal_user_is_denied_admin_permission(self):
        user = User.objects.create_user(
            email="user@example.com",
            name="Normal User",
            password="UserPassword123!",
        )
        request = self.factory.get("/")
        request.user = user
        assert self.permission.has_permission(request, None) is False
