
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
