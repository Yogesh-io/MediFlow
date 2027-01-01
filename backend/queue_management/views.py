from django.db import transaction
from django.db.models import Max
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from accounts.permissions import IsAdmin, IsReceptionist, IsDoctor
from doctors.models import DoctorProfile
from notifications.models import Notification
from .models import QueueEntry
from .serializers import QueueEntrySerializer
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404


class QueueEntryCreateView(generics.CreateAPIView):

    serializer_class = QueueEntrySerializer

    permission_classes = [IsAuthenticated,IsAdmin | IsReceptionist]

    def perform_create(self, serializer):

        appointment = serializer.validated_data['appointment']

        with transaction.atomic():

            doctor = DoctorProfile.objects.select_for_update().get(
                pk=appointment.doctor_id
            )

            queue_date = appointment.appointment_date

            last_token = QueueEntry.objects.filter(
                doctor=doctor,
                queue_date=queue_date
            ).aggregate(
                max_token=Max('token_number')
            )['max_token']

            next_token = (last_token or 0) + 1

            serializer.save(
                doctor=doctor,
                queue_date=queue_date,
                token_number=next_token
            )

class QueueEntryListView(generics.ListAPIView):

    serializer_class = QueueEntrySerializer

    permission_classes = [
        IsAuthenticated,
        IsAdmin | IsReceptionist | IsDoctor
    ]

    def get_queryset(self):

        queryset = QueueEntry.objects.select_related(
            'appointment__patient',
            'doctor',
            'doctor__user'
        )

        user = self.request.user

        if user.role == 'doctor':
            doctor_profile = DoctorProfile.objects.get(user=user)
            queryset = queryset.filter(doctor=doctor_profile)

        elif user.role in ['admin', 'receptionist']:
            doctor_id = self.request.query_params.get('doctor')
            if doctor_id:
                queryset = queryset.filter(doctor_id=doctor_id)

        queue_date = self.request.query_params.get('date')

        if queue_date:
            queryset = queryset.filter(queue_date=queue_date)

        return queryset

class QueueEntryStatusUpdateView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsAdmin | IsReceptionist | IsDoctor
    ]

    def patch(self, request, pk):

        queue_entry = get_object_or_404(
            QueueEntry,
            pk=pk
        )

        # Doctor can update only their own queue
        if request.user.role == 'doctor':
            if queue_entry.doctor.user_id != request.user.id:
                return Response(
                    {"message": "You cannot update another doctor's queue."},
                    status=status.HTTP_403_FORBIDDEN
                )

        new_status = request.data.get('status')

        allowed_statuses = [
            'waiting',
            'in_progress',
            'completed',
            'cancelled'
        ]

        if new_status not in allowed_statuses:
            return Response(
                {"message": "Invalid queue status."},
                status=status.HTTP_400_BAD_REQUEST
            )

        previous_status = queue_entry.status

        queue_entry.status = new_status
        queue_entry.save()

        if previous_status != new_status:

            Notification.objects.create(
                recipient=queue_entry.appointment.patient,
                title="Queue Status Updated",
                message=(
                    f"Your token {queue_entry.token_display} "
                    f"status has been updated to "
                    f"{new_status.replace('_', ' ').title()}."
                ),
                notification_type="queue"
            )

        return Response(
            {
                "message": "Queue status updated successfully!",
                "token": queue_entry.token_display,
                "status": queue_entry.status
            },
            status=status.HTTP_200_OK
        )