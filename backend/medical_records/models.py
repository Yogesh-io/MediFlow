from django.db import models
from appointments.models import Appointment


class MedicalRecord(models.Model):

    appointment = models.OneToOneField(
        Appointment,
        on_delete=models.PROTECT,
        related_name='medical_record'
    )

    symptoms = models.TextField()

    diagnosis = models.TextField()

    doctor_notes = models.TextField(blank=True)

    prescription = models.TextField(blank=True)

    treatment_plan = models.TextField(blank=True)

    follow_up_date = models.DateField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Medical Record - Appointment {self.appointment.id}"