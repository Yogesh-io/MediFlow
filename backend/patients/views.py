from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import PatientProfile
from .serializers import PatientProfileSerializer

from accounts.permissions import IsPatient, IsReceptionist,IsAdmin
from accounts.serializers import PatientRegistrationSerializer


class PatientProfileView(generics.RetrieveUpdateAPIView):

    serializer_class = PatientProfileSerializer

    permission_classes = [
        IsAuthenticated,
        IsPatient,
    ]

    def get_object(self):

        profile, created = PatientProfile.objects.get_or_create(
            user=self.request.user
        )

        return profile


class ReceptionistPatientRegistrationView(generics.CreateAPIView):

    serializer_class = PatientRegistrationSerializer

    permission_classes = [
        IsAuthenticated,
        IsReceptionist,
    ]

class AdminPatientListView(generics.ListAPIView):

    serializer_class = PatientProfileSerializer

    permission_classes = [
        IsAuthenticated,
        IsAdmin
    ]

    queryset = PatientProfile.objects.select_related('user').all()