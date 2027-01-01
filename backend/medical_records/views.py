from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from accounts.permissions import IsDoctor, IsPatient
from .models import MedicalRecord
from .serializers import MedicalRecordSerializer


class MedicalRecordCreateView(generics.CreateAPIView):

    serializer_class = MedicalRecordSerializer

    permission_classes = [IsAuthenticated, IsDoctor]


class DoctorMedicalRecordListView(generics.ListAPIView):

    serializer_class = MedicalRecordSerializer

    permission_classes = [IsAuthenticated, IsDoctor]

    def get_queryset(self):

        return MedicalRecord.objects.filter(
            appointment__doctor__user=self.request.user
        ).select_related(
            'appointment',
            'appointment__patient',
            'appointment__doctor',
            'appointment__doctor__user'
        )

class PatientMedicalHistoryView(generics.ListAPIView):

    serializer_class = MedicalRecordSerializer

    permission_classes = [IsAuthenticated, IsPatient]

    def get_queryset(self):

        return MedicalRecord.objects.filter(
            appointment__patient=self.request.user
        ).select_related(
            'appointment',
            'appointment__doctor',
            'appointment__doctor__user'
        )