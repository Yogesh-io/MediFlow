from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from accounts.permissions import IsPatient, IsDoctor, IsAdmin, IsReceptionist
from .models import DoctorProfile
from .models import Appointment
from .serializers import AppointmentSerializer
from notifications.models import Notification
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.views import APIView
from uuid import uuid4
from django.db import transaction
from django.db.models import Max
from rest_framework.exceptions import ValidationError
from accounts.models import User
from patients.models import PatientProfile
from django.db.models import Q
from queue_management.models import QueueEntry
from queue_management.serializers import QueueEntrySerializer
from django.conf import settings
from django.contrib.auth.tokens import default_token_generator
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from urllib.parse import urlencode

from .serializers import WalkInAppointmentSerializer

class AppointmentCreateView(generics.CreateAPIView):

    serializer_class = AppointmentSerializer

    permission_classes = [IsAuthenticated,IsPatient]

    def perform_create(self, serializer):

        appointment = serializer.save(patient=self.request.user)

        # Notify Patient
        Notification.objects.create(
            recipient=appointment.patient,
            title="Appointment Booked",
            message=f"Your appointment with Dr. {appointment.doctor.user.get_full_name()} is booked for {appointment.appointment_date} at {appointment.appointment_time}.",
            notification_type="appointment"
        )

        # Notify Doctor
        Notification.objects.create(
            recipient=appointment.doctor.user,
            title="New Appointment Received",
            message=f"New appointment booked by {appointment.patient.get_full_name()} for {appointment.appointment_date} at {appointment.appointment_time}.",
            notification_type="appointment"
        )


class PatientAppointmentListView(generics.ListAPIView):

    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated,IsPatient]

    def get_queryset(self):

        return Appointment.objects.filter(
            patient=self.request.user
        ).select_related('doctor','doctor__user','patient')

class PatientAppointmentDetailView(generics.RetrieveAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated, IsPatient]

    def get_queryset(self):
        return Appointment.objects.filter(
            patient=self.request.user
        ).select_related('doctor', 'doctor__user', 'patient')


class PatientAppointmentCancelView(generics.UpdateAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated, IsPatient]

    def get_queryset(self):
        return Appointment.objects.filter(
            patient=self.request.user
        )

    def update(self, request, *args, **kwargs):
        appointment = self.get_object()

        if appointment.status in ['cancelled', 'completed']:
            return Response(
                {
                    "message": "This appointment cannot be cancelled."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        appointment.status = 'cancelled'
        appointment.save()

        return Response(
            {
                "message": "Appointment cancelled successfully!",
                "appointment_id": appointment.id,
                "status": appointment.status
            },
            status=status.HTTP_200_OK
        )


class DoctorAppointmentListView(generics.ListAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated, IsDoctor]

    def get_queryset(self):
        doctor_profile = DoctorProfile.objects.get(
            user=self.request.user
        )

        return Appointment.objects.filter(
            doctor=doctor_profile
        ).select_related('patient', 'doctor', 'doctor__user')

class DoctorAppointmentCompleteView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsDoctor
    ]

    @transaction.atomic
    def patch(self, request, pk):

        appointment = get_object_or_404(
            Appointment.objects.select_for_update(),
            pk=pk,
            doctor__user=request.user
        )

        # Prevent cancelled appointment completion
        if appointment.status == 'cancelled':
            return Response(
                {
                    "message": "Cancelled appointment cannot be completed."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Get current local date and time
        today = timezone.localdate()

        current_time = timezone.localtime().time().replace(
            tzinfo=None,
            second=0,
            microsecond=0
        )

        # Prevent future date completion
        if appointment.appointment_date > today:
            return Response(
                {
                    "message": "Future appointment cannot be completed."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Prevent future time completion on the same day
        if (
            appointment.appointment_date == today
            and appointment.appointment_time > current_time
        ):
            return Response(
                {
                    "message": "Appointment cannot be completed before its scheduled time."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        already_completed = appointment.status == 'completed'

        # Update Appointment Status
        if not already_completed:

            appointment.status = 'completed'

            appointment.save(
                update_fields=['status', 'updated_at']
            )

        # Synchronize Queue Status
        queue_entry = getattr(
            appointment,
            'queue_entry',
            None
        )

        if queue_entry and queue_entry.status != 'completed':

            queue_entry.status = 'completed'

            queue_entry.save(
                update_fields=['status', 'updated_at']
            )

            Notification.objects.create(
                recipient=appointment.patient,
                title="Queue Status Updated",
                message=(
                    f"Your token {queue_entry.token_display} "
                    f"has been marked as completed."
                ),
                notification_type="queue"
            )

        # Consultation Completion Notification
        if not already_completed:

            Notification.objects.create(
                recipient=appointment.patient,
                title="Consultation Completed",
                message=(
                    f"Your consultation with Dr. "
                    f"{appointment.doctor.user.get_full_name()} "
                    f"has been completed."
                ),
                notification_type="appointment"
            )

        return Response(
            {
                "message": (
                    "Appointment and queue synchronized successfully!"
                    if not already_completed
                    else "Appointment already completed. Queue synchronization checked."
                ),
                "appointment_id": appointment.id,
                "appointment_status": appointment.status,
                "queue_status": (
                    queue_entry.status if queue_entry else None
                )
            },
            status=status.HTTP_200_OK
        )

class WalkInAppointmentBookingView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsReceptionist
    ]

    @transaction.atomic
    def post(self, request):

        serializer = WalkInAppointmentSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data.copy()

        # Patient Information
        first_name = data.pop('first_name').strip()
        last_name = data.pop('last_name').strip()
        phone = data.pop('phone').strip()
        email = data.pop('email', '').strip()

        # Patient Profile Information
        profile_data = {
            'date_of_birth': data.pop('date_of_birth', None),
            'gender': data.pop('gender', ''),
            'blood_group': data.pop('blood_group', ''),
            'address': data.pop('address', ''),
            'emergency_contact': data.pop('emergency_contact', ''),
        }

        # Appointment Information
        doctor = data.pop('doctor')
        appointment_date = data.pop('appointment_date')
        appointment_time = data.pop('appointment_time')
        reason = data.pop('reason', '')

        today = timezone.localdate()

        # Prevent past appointments
        if appointment_date < today:
            raise ValidationError({
                'appointment_date': 'Past appointment dates are not allowed.'
            })

        if appointment_date == today:

            current_time = timezone.localtime().time().replace(
                tzinfo=None,
                second=0,
                microsecond=0
            )

            if appointment_time <= current_time:
                raise ValidationError({
                    'appointment_time': 'Please select a future time.'
                })

        # Lock Doctor Row
        doctor = DoctorProfile.objects.select_for_update().get(
            pk=doctor.pk
        )

        if not doctor.is_available:
            raise ValidationError({
                'doctor': 'This doctor is currently unavailable.'
            })

        # Check Duplicate Appointment Slot
        slot_exists = Appointment.objects.filter(
            doctor=doctor,
            appointment_date=appointment_date,
            appointment_time=appointment_time
        ).exclude(
            status='cancelled'
        ).exists()

        if slot_exists:
            raise ValidationError({
                'appointment_time': 'This time slot is already booked.'
            })

        # Find Existing Patient Using Mobile Number
        matching_patients = list(
            User.objects.select_for_update().filter(
                phone=phone,
                role='patient'
            )[:2]
        )

        if len(matching_patients) > 1:
            raise ValidationError({
                'phone': 'Multiple patient accounts use this number. Please verify the patient.'
            })

        patient_created = False

        if matching_patients:

            patient = matching_patients[0]

            # Verify Patient Name
            if (
                patient.first_name.strip().casefold() != first_name.casefold()
                or patient.last_name.strip().casefold() != last_name.casefold()
            ):
                raise ValidationError({
                    'phone': 'This mobile number belongs to another patient. Please verify the details.'
                })

        else:

            # Check Email Uniqueness
            if email and User.objects.filter(
                email__iexact=email
            ).exists():

                raise ValidationError({
                    'email': 'This email is already registered to another account.'
                })

            # Generate Unique Username
            unique_id = uuid4().hex[:10]

            phone_digits = ''.join(
                character for character in phone
                if character.isdigit()
            )

            username = f"walkin_{phone_digits}_{unique_id}"

            # Generate Internal Placeholder Email if not provided
            patient_email = email or (
                f"walkin_{unique_id}@no-email.mediflow.invalid"
            )

            # Create Patient Account
            patient = User.objects.create_user(
                username=username,
                email=patient_email,
                password=None,
                first_name=first_name,
                last_name=last_name,
                phone=phone,
                role='patient'
            )

            # Ensure Patient cannot login without account setup
            patient.set_unusable_password()
            patient.save(update_fields=['password'])

            # Create Patient Profile
            PatientProfile.objects.create(
                user=patient,
                **profile_data
            )

            patient_created = True
        # Generate Activation Link for Patients
        # who do not have a usable password

        activation_link = None

        if not patient.has_usable_password():

            uid = urlsafe_base64_encode(
                force_bytes(patient.pk)
            )

            token = default_token_generator.make_token(
                patient
            )

            frontend_url = settings.FRONTEND_URL.rstrip("/")

            query_params = urlencode({
                "uid": uid,
                "token": token
            })

            activation_link = (
                f"{frontend_url}/activate-walkin?{query_params}"
            )

        # Create Appointment
        appointment = Appointment.objects.create(
            patient=patient,
            doctor=doctor,
            appointment_date=appointment_date,
            appointment_time=appointment_time,
            reason=reason,
            status='pending'
        )

        # Patient Notification
        Notification.objects.create(
            recipient=patient,
            title='Walk-in Appointment Booked',
            message=(
                f"Your appointment with Dr. "
                f"{doctor.user.get_full_name()} "
                f"is booked for {appointment_date} "
                f"at {appointment_time}."
            ),
            notification_type='appointment'
        )

        # Doctor Notification
        Notification.objects.create(
            recipient=doctor.user,
            title='New Walk-in Appointment',
            message=(
                f"Walk-in appointment booked for "
                f"{patient.get_full_name()} "
                f"on {appointment_date} at {appointment_time}."
            ),
            notification_type='appointment'
        )

        # Automatic Queue Token for Today's Appointment
        queue_entry = None

        if appointment_date == today:

            last_token = QueueEntry.objects.filter(
                doctor=doctor,
                queue_date=appointment_date
            ).aggregate(
                max_token=Max('token_number')
            )['max_token']

            next_token = (last_token or 0) + 1

            queue_entry = QueueEntry.objects.create(
                appointment=appointment,
                doctor=doctor,
                queue_date=appointment_date,
                token_number=next_token,
                is_emergency=False,
                status='waiting'
            )

        return Response(
            {
                'message': 'Walk-in appointment booked successfully!',
                'patient_created': patient_created,
                'patient': {
                    'id': patient.id,
                    'username': patient.username,
                    'name': patient.get_full_name(),
                    'phone': patient.phone,
                },
                'activation_link': activation_link,
                'appointment': AppointmentSerializer(
                    appointment
                ).data,
                'queue_token': (
                    QueueEntrySerializer(queue_entry).data
                    if queue_entry
                    else None
                )
            },
            status=status.HTTP_201_CREATED
        )

class AdminAppointmentListView(generics.ListAPIView):

    serializer_class = AppointmentSerializer

    permission_classes = [
        IsAuthenticated,
        IsAdmin
    ]

    def get_queryset(self):

        queryset = Appointment.objects.select_related(
            'patient',
            'doctor',
            'doctor__user'
        ).all()

        # Filter by Patient ID
        patient_id = self.request.query_params.get('patient')

        if patient_id:
            queryset = queryset.filter(
                patient_id=patient_id
            )

        # Filter by Doctor ID
        doctor_id = self.request.query_params.get('doctor')

        if doctor_id:
            queryset = queryset.filter(
                doctor_id=doctor_id
            )

        # Filter by Appointment Status
        status_filter = self.request.query_params.get('status')

        if status_filter:
            queryset = queryset.filter(
                status=status_filter
            )

        # Filter by Appointment Date
        appointment_date = self.request.query_params.get('date')

        if appointment_date:
            queryset = queryset.filter(
                appointment_date=appointment_date
            )

        # Search Patient or Doctor
        search = self.request.query_params.get('search')

        if search:
            queryset = queryset.filter(
                Q(patient__first_name__icontains=search) |
                Q(patient__last_name__icontains=search) |
                Q(patient__username__icontains=search) |
                Q(patient__phone__icontains=search) |
                Q(doctor__user__first_name__icontains=search) |
                Q(doctor__user__last_name__icontains=search) |
                Q(doctor__specialization__icontains=search)
            )

        return queryset