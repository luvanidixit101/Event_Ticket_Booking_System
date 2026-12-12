from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """Public/authenticated user representation."""

    class Meta:
        model = User
        fields = ["id", "name", "email", "role", "created_at"]
        read_only_fields = fields


class RegisterSerializer(serializers.Serializer):
    """Validates user registration payload."""

    name = serializers.CharField(max_length=150, required=True, allow_blank=False)
    email = serializers.EmailField(required=True)
    password = serializers.CharField(write_only=True, required=True, min_length=8)

    def validate_email(self, value: str) -> str:
        normalized = value.strip().lower()
        if User.objects.filter(email__iexact=normalized).exists():
            raise serializers.ValidationError("Email address is already registered.")
        return normalized

    def validate_password(self, value: str) -> str:
        validate_password(value)
        return value


class LoginSerializer(serializers.Serializer):
    """Validates user login credentials."""

    email = serializers.EmailField(required=True)
    password = serializers.CharField(write_only=True, required=True, allow_blank=False)


class LogoutSerializer(serializers.Serializer):
    """Validates refresh token on logout."""

    refresh = serializers.CharField(required=True, allow_blank=False)
