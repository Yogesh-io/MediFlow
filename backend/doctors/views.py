
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.generics import RetrieveAPIView
from accounts.permissions import (
    IsAdmin,
    IsDoctor,
    IsPatient,
    IsReceptionist,
)
from .models import DoctorProfile
from rest_framework import generics
from accounts.permissions import IsPatient
from .serializers import (DoctorCreateSerializer,DoctorProfileSerializer,)


# Admin: Create Doctor
class DoctorCreateView(APIView):

    permission_classes = [IsAuthenticated, IsAdmin]

    def post(self, request):

        serializer = DoctorCreateSerializer(data=request.data)

        if serializer.is_valid():

            doctor = serializer.save()

            response_serializer = DoctorProfileSerializer(doctor)

            return Response(
                {
                    "message": "Doctor created successfully!",
                    "doctor": response_serializer.data
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class DoctorProfileView(RetrieveAPIView):

    serializer_class = DoctorProfileSerializer
    permission_classes = [IsAuthenticated, IsDoctor]

    def get_object(self):

        return DoctorProfile.objects.get(
            user=self.request.user
        )

class AvailableDoctorListView(generics.ListAPIView):

    serializer_class = DoctorProfileSerializer

    permission_classes = [
        IsAuthenticated,
        IsPatient | IsReceptionist
    ]

    def get_queryset(self):

        return DoctorProfile.objects.filter(
            is_available=True
        ).select_related('user')

class AdminDoctorListView(generics.ListAPIView):

    serializer_class = DoctorProfileSerializer

    permission_classes = [
        IsAuthenticated,
        IsAdmin
    ]

    queryset = DoctorProfile.objects.select_related('user').all()