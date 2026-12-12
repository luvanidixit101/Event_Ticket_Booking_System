from rest_framework.permissions import BasePermission


class IsBookingOwner(BasePermission):
    """Allow access only to the user who created the booking."""

    message = "You are not authorized to perform this action."

    def has_object_permission(self, request, view, obj) -> bool:
        return bool(request.user and request.user.is_authenticated and obj.user_id == request.user.id)


class IsBookingOwnerOrAdmin(BasePermission):
    """Allow access to the booking owner or an ADMIN user."""

    message = "You are not authorized to perform this action."

    def has_object_permission(self, request, view, obj) -> bool:
        if not (request.user and request.user.is_authenticated):
            return False
        return obj.user_id == request.user.id or getattr(request.user, "role", None) == "ADMIN"
