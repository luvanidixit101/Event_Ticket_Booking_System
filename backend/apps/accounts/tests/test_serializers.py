import pytest
from django.contrib.auth import get_user_model
from apps.accounts.serializers import RegisterSerializer

User = get_user_model()


@pytest.mark.django_db
class TestAccountSerializers:
    def test_register_serializer_valid_data(self):
        serializer = RegisterSerializer(
            data={
                "name": "John Doe",
                "email": "john@example.com",
                "password": "Password123!",
            }
        )
        assert serializer.is_valid(), serializer.errors

    def test_register_serializer_rejects_duplicate_email(self):
        User.objects.create_user(
            email="john@example.com",
            name="Existing",
            password="Password123!",
        )
        serializer = RegisterSerializer(
            data={
                "name": "John Doe",
                "email": "JOHN@example.com",
                "password": "Password123!",
            }
        )
        assert not serializer.is_valid()
        assert "email" in serializer.errors

    def test_register_serializer_rejects_short_password(self):
        serializer = RegisterSerializer(
            data={
                "name": "John Doe",
                "email": "john2@example.com",
                "password": "123",
            }
        )
        assert not serializer.is_valid()
        assert "password" in serializer.errors
