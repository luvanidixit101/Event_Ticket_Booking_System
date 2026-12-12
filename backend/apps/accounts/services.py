from django.contrib.auth import authenticate, get_user_model
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from common.exceptions import BusinessLogicError

User = get_user_model()


class AuthService:
    """Business logic for user registration, login, and token lifecycle."""

    @staticmethod
    def register_user(*, name: str, email: str, password: str) -> User:
        normalized_email = email.strip().lower()
        if User.objects.filter(email__iexact=normalized_email).exists():
            raise BusinessLogicError("Email address is already registered.")
        return User.objects.create_user(
            email=normalized_email,
            name=name.strip(),
            password=password,
            role=User.Role.USER,
        )

    @staticmethod
    def login_user(*, email: str, password: str) -> dict:
        normalized_email = email.strip().lower()
        user = authenticate(username=normalized_email, password=password)
        if user is None or not user.is_active:
            raise AuthenticationFailed("Invalid email or password.")

        refresh = RefreshToken.for_user(user)
        return {
            "user": user,
            "tokens": {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            },
        }

    @staticmethod
    def logout_user(*, refresh_token: str) -> None:
        if not refresh_token:
            raise BusinessLogicError("Refresh token is required to logout.")
        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
        except TokenError as exc:
            raise BusinessLogicError("Invalid or expired refresh token.") from exc
