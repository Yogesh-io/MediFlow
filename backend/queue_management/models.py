from django.db import models
from appointments.models import Appointment
from doctors.models import DoctorProfile


class QueueEntry(models.Model):

    STATUS_CHOICES = [
        ('waiting', 'Waiting'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    appointment = models.OneToOneField(
        Appointment,
        on_delete=models.CASCADE,
        related_name='queue_entry'
    )

    doctor = models.ForeignKey(
        DoctorProfile,
        on_delete=models.CASCADE,
        related_name='queue_entries'
    )

    queue_date = models.DateField()

    token_number = models.PositiveIntegerField()

    is_emergency = models.BooleanField(default=False)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='waiting'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-is_emergency', 'token_number']

        constraints = [
            models.UniqueConstraint(
                fields=['doctor', 'queue_date', 'token_number'],
                name='unique_doctor_daily_token'
            )
        ]

    def __str__(self):
        return f"T{self.token_number:03d} - {self.doctor.user.username}"

    @property
    def token_display(self):
        return f"T{self.token_number:03d}"