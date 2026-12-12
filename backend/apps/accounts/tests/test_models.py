import pytest
from django.contrib.auth import get_user_model
from django.db import IntegrityError

User = get_user_model()


@pytest.mark.django_db
class TestUserModel:
    def test_create_user_hashes_password_and_defaults_to_user_role(self):
        user = User.objects.create_user(
            email="Alice@Example.com",
            name="Alice",
            password="StrongPassword123!",
        )
        assert user.email == "alice@example.com"
        assert user.name == "Alice"
        assert user.role == User.Role.USER
        assert user.is_active is True
        assert user.is_staff is False
        assert user.check_password("StrongPassword123!")
        assert user.password != "StrongPassword123!"

    def test_create_superuser_sets_admin_role(self):
        admin = User.objects.create_superuser(
            email="admin@example.com",
            name="Admin User",
            password="AdminPassword123!",
        )
        assert admin.role == User.Role.ADMIN
        assert admin.is_staff is True
        assert admin.is_superuser is True

    def test_duplicate_email_raises_integrity_error(self):
        User.objects.create_user(
            email="dup@example.com",
            name="First",
            password="StrongPassword123!",
        )
        with pytest.raises(IntegrityError):
            User.objects.create_user(
                email="dup@example.com",
                name="Second",
                password="StrongPassword123!",
            )
