
from rest_framework.permissions import BasePermission


class IsAdmin(BasePermission):
    message = "Only Admin can access this resource."

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'admin'
        )


class IsDoctor(BasePermission):
    message = "Only Doctor can access this resource."

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'doctor'
        )


class IsReceptionist(BasePermission):
    message = "Only Receptionist can access this resource."

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'receptionist'
        )


class IsPatient(BasePermission):
    message = "Only Patient can access this resource."

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'patient'
        )
