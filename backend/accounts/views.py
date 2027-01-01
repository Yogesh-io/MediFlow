
from rest_framework import status
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils.encoding import force_str
from django.utils.http import urlsafe_base64_decode
from accounts.models import User
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated


class ProfileView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        user = request.user

        return Response({
            "message": "Authentication successful!",
            "username": user.username,
            "email": user.email,
            "role": user.role,
            "phone": user.phone,
        })


from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import generics
from rest_framework.permissions import AllowAny
from .serializers import PatientRegistrationSerializer

from .permissions import IsAdmin


class AdminDashboardView(APIView):

    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        return Response({
            "message": "Welcome to MediFlow Admin Dashboard!",
            "username": request.user.username,
            "role": request.user.role,
            "access": "Full Admin Access"
        })



class PatientRegistrationView(generics.CreateAPIView):

    serializer_class = PatientRegistrationSerializer
    permission_classes = [AllowAny]

class WalkInPatientActivationView(APIView):

    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):

        uidb64 = request.data.get('uid')
        token = request.data.get('token')
        password = request.data.get('password')
        confirm_password = request.data.get('confirm_password')

        # Check required fields
        if not all([uidb64, token, password, confirm_password]):
            return Response(
                {
                    "message": "All fields are required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check password confirmation
        if password != confirm_password:
            return Response(
                {
                    "confirm_password": "Passwords do not match."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Decode Patient ID
        try:
            user_id = force_str(
                urlsafe_base64_decode(uidb64)
            )

            patient = User.objects.get(
                pk=user_id,
                role='patient'
            )

        except (
            TypeError,
            ValueError,
            OverflowError,
            User.DoesNotExist
        ):
            return Response(
                {
                    "message": "Invalid or expired activation link."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Prevent activating an already activated account
        if patient.has_usable_password():
            return Response(
                {
                    "message": "This account has already been activated."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Verify activation token
        if not default_token_generator.check_token(
            patient,
            token
        ):
            return Response(
                {
                    "message": "Invalid or expired activation link."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate password using Django validators
        try:
            validate_password(password, patient)

        except DjangoValidationError as error:
            return Response(
                {
                    "password": error.messages
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Set new password
        patient.set_password(password)

        patient.save(
            update_fields=['password']
        )

        return Response(
            {
                "message": "Account activated successfully! You can now log in."
            },
            status=status.HTTP_200_OK
        )