from django.contrib.auth import get_user_model
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Count
from django.db.models import Sum
from accounts.permissions import IsAdmin
from appointments.models import Appointment
from doctors.models import DoctorProfile
from queue_management.models import QueueEntry


User = get_user_model()


class AdminAnalyticsDashboardView(APIView):

    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):

        today = timezone.localdate()

        total_patients = User.objects.filter(
            role='patient'
        ).count()

        total_doctors = DoctorProfile.objects.count()

        total_appointments = Appointment.objects.count()

        today_appointments = Appointment.objects.filter(
            appointment_date=today
        ).count()

        pending_appointments = Appointment.objects.filter(
            status='pending'
        ).count()

        confirmed_appointments = Appointment.objects.filter(
            status='confirmed'
        ).count()

        completed_appointments = Appointment.objects.filter(
            status='completed'
        ).count()

        cancelled_appointments = Appointment.objects.filter(
            status='cancelled'
        ).count()

        today_queue = QueueEntry.objects.filter(
            queue_date=today
        )

        queue_waiting = today_queue.filter(
            status='waiting'
        ).count()

        queue_in_progress = today_queue.filter(
            status='in_progress'
        ).count()

        queue_completed = today_queue.filter(
            status='completed'
        ).count()

        return Response({
            "dashboard_date": today,
            "total_patients": total_patients,
            "total_doctors": total_doctors,
            "total_appointments": total_appointments,
            "today_appointments": today_appointments,
            "pending_appointments": pending_appointments,
            "confirmed_appointments": confirmed_appointments,
            "completed_appointments": completed_appointments,
            "cancelled_appointments": cancelled_appointments,
            "queue_statistics": {
                "waiting": queue_waiting,
                "in_progress": queue_in_progress,
                "completed": queue_completed
            }
        })

class MonthlyAnalyticsView(APIView):

    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):

        today = timezone.localdate()
        year = request.query_params.get('year', today.year)

        try:
            year = int(year)
            if year < 2000 or year > 2100:
                raise ValueError
        except (TypeError, ValueError):
            return Response(
                {"error": "Please provide a valid year."},
                status=400
            )

        monthly_data = Appointment.objects.filter(
            appointment_date__year=year
        ).values(
            'appointment_date__month'
        ).annotate(
            total=Count('id')
        ).order_by(
            'appointment_date__month'
        )

        return Response({
            "year": year,
            "monthly_appointments": [
                {
                    "month": item['appointment_date__month'],
                    "total_appointments": item['total']
                }
                for item in monthly_data
            ]
        })

class RevenueAnalyticsView(APIView):

    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):

        completed_appointments = Appointment.objects.filter(
            status='completed'
        )

        total_revenue = completed_appointments.aggregate(
            revenue=Sum('doctor__consultation_fee')
        )['revenue'] or 0

        doctor_revenue = completed_appointments.values(
            'doctor__id',
            'doctor__user__first_name',
            'doctor__user__last_name',
            'doctor__specialization'
        ).annotate(
            total_appointments=Count('id'),
            revenue=Sum('doctor__consultation_fee')
        ).order_by('-revenue')

        return Response({
            "total_estimated_revenue": total_revenue,
            "revenue_by_doctor": [
                {
                    "doctor": item['doctor__user__first_name'] + " " + item['doctor__user__last_name'],
                    "specialization": item['doctor__specialization'],
                    "completed_appointments": item['total_appointments'],
                    "estimated_revenue": item['revenue']
                }
                for item in doctor_revenue
            ]
        })