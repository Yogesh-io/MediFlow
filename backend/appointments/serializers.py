
from rest_framework import serializers

from .models import Appointment
from doctors.models import DoctorProfile


class AppointmentSerializer(serializers.ModelSerializer):

    patient_name = serializers.CharField(
        source='patient.get_full_name',
        read_only=True
    )

    doctor_name = serializers.CharField(
        source='doctor.user.get_full_name',
        read_only=True
    )

    specialization = serializers.CharField(
        source='doctor.specialization',
        read_only=True
    )

    def validate(self, attrs):

        doctor = attrs.get('doctor')
        appointment_date = attrs.get('appointment_date')
        appointment_time = attrs.get('appointment_time')

        # Check Doctor Availability
        if not doctor.is_available:
            raise serializers.ValidationError({
                "doctor": "This doctor is currently unavailable."
            })

        existing_appointment = Appointment.objects.filter(
            doctor=doctor,
            appointment_date=appointment_date,
            appointment_time=appointment_time
        ).exclude(
            status='cancelled'
        )

        if existing_appointment.exists():
            raise serializers.ValidationError({
                "appointment_time": "This time slot is already booked. Please select another time."
            })

        return attrs


    class Meta:
        model = Appointment

        fields = [
            'id',
            'patient',
            'patient_name',
            'doctor',
            'doctor_name',
            'specialization',
            'appointment_date',
            'appointment_time',
            'reason',
            'status',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'patient',
            'patient_name',
            'doctor_name',
            'specialization',
            'status',
            'created_at',
            'updated_at',
        ]
from patients.models import PatientProfile


class WalkInAppointmentSerializer(serializers.Serializer):

    # Patient Information
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)

    phone = serializers.CharField(max_length=15)

    email = serializers.EmailField(
        required=False,
        allow_blank=True
    )

    date_of_birth = serializers.DateField(
        required=False,
        allow_null=True
    )

    gender = serializers.ChoiceField(
        choices=PatientProfile.GENDER_CHOICES,
        required=False,
        allow_blank=True
    )

    blood_group = serializers.CharField(
        max_length=5,
        required=False,
        allow_blank=True
    )

    address = serializers.CharField(
        required=False,
        allow_blank=True
    )

    emergency_contact = serializers.CharField(
        max_length=15,
        required=False,
        allow_blank=True
    )

    # Appointment Information
    doctor = serializers.PrimaryKeyRelatedField(
        queryset=DoctorProfile.objects.filter(is_available=True)
    )

    appointment_date = serializers.DateField()

    appointment_time = serializers.TimeField()

    reason = serializers.CharField(
        required=False,
        allow_blank=True
    )