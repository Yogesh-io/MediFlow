from rest_framework import serializers
from .models import MedicalRecord


class MedicalRecordSerializer(serializers.ModelSerializer):

    patient_name = serializers.CharField(
        source='appointment.patient.get_full_name',
        read_only=True
    )

    doctor_name = serializers.CharField(
        source='appointment.doctor.user.get_full_name',
        read_only=True
    )

    appointment_id = serializers.IntegerField(
        source='appointment.id',
        read_only=True
    )

    class Meta:
        model = MedicalRecord

        fields = [
            'id',
            'appointment',
            'appointment_id',
            'patient_name',
            'doctor_name',
            'symptoms',
            'diagnosis',
            'doctor_notes',
            'prescription',
            'treatment_plan',
            'follow_up_date',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'patient_name',
            'doctor_name',
            'appointment_id',
            'created_at',
            'updated_at',
        ]

    def validate_appointment(self, appointment):

        request = self.context.get('request')

        # Check Doctor Ownership
        if (
            request is None
            or appointment.doctor.user_id != request.user.id
        ):
            raise serializers.ValidationError(
                "You can only create records for your own patients."
            )

        # Prevent Cancelled Appointment
        if appointment.status == 'cancelled':
            raise serializers.ValidationError(
                "Cannot create medical record for a cancelled appointment."
            )

        # Allow only Completed Appointment
        if appointment.status != 'completed':
            raise serializers.ValidationError(
                "Medical records can only be created for completed appointments."
            )

        # Prevent Duplicate Records
        if hasattr(appointment, 'medical_record'):
            raise serializers.ValidationError(
                "Medical record already exists for this appointment."
            )

        return appointment
