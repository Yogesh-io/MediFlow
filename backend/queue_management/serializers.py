from rest_framework import serializers
from django.db.models import Q
from .models import QueueEntry


class QueueEntrySerializer(serializers.ModelSerializer):

    patient_name = serializers.CharField(
        source='appointment.patient.get_full_name',
        read_only=True
    )

    doctor_name = serializers.CharField(
        source='appointment.doctor.user.get_full_name',
        read_only=True
    )

    specialization = serializers.CharField(
        source='appointment.doctor.specialization',
        read_only=True
    )

    token_display = serializers.CharField(read_only=True)

    estimated_wait_minutes = serializers.SerializerMethodField()

    class Meta:
        model = QueueEntry

        fields = [
            'id',
            'appointment',
            'patient_name',
            'doctor_name',
            'specialization',
            'queue_date',
            'token_number',
            'token_display',
            'is_emergency',
            'status',
            'estimated_wait_minutes',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'patient_name',
            'doctor_name',
            'specialization',
            'queue_date',
            'token_number',
            'token_display',
            'status',
            'estimated_wait_minutes',
            'created_at',
        ]

    def validate_appointment(self, appointment):

        if appointment.status in ['cancelled', 'completed']:
            raise serializers.ValidationError(
                "Cancelled or completed appointments cannot enter the queue."
            )

        if QueueEntry.objects.filter(appointment=appointment).exists():
            raise serializers.ValidationError(
                "This appointment is already added to the queue."
            )

        return appointment

    def get_estimated_wait_minutes(self, obj):

        if obj.status == 'in_progress':
            return 0

        if obj.status != 'waiting':
            return None

        waiting = QueueEntry.objects.filter(
            doctor=obj.doctor,
            queue_date=obj.queue_date,
            status='waiting'
        ).exclude(pk=obj.pk)

        if obj.is_emergency:
            waiting = waiting.filter(
                is_emergency=True,
                token_number__lt=obj.token_number
            )
        else:
            waiting = waiting.filter(
                Q(is_emergency=True) |
                Q(is_emergency=False, token_number__lt=obj.token_number)
            )

        currently_served = QueueEntry.objects.filter(
            doctor=obj.doctor,
            queue_date=obj.queue_date,
            status='in_progress'
        ).count()

        average_time = 15

        return (waiting.count() + currently_served) * average_time