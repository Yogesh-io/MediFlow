
from django.urls import path

from .views import (AppointmentCreateView,PatientAppointmentListView,PatientAppointmentDetailView, PatientAppointmentCancelView, DoctorAppointmentListView,DoctorAppointmentCompleteView,WalkInAppointmentBookingView,AdminAppointmentListView)

urlpatterns = [

    path('book/',AppointmentCreateView.as_view(),name='appointment-book'),
    path('my-appointments/',PatientAppointmentListView.as_view(),name='my-appointments'),
    path('my-appointments/<int:pk>/',PatientAppointmentDetailView.as_view(),name='appointment-detail'),
    path('my-appointments/<int:pk>/cancel/',PatientAppointmentCancelView.as_view(),name='appointment-cancel'),
    path('doctor-appointments/',DoctorAppointmentListView.as_view(),name='doctor-appointments'),
    path('doctor-appointments/<int:pk>/complete/',DoctorAppointmentCompleteView.as_view(),name='doctor-appointment-complete'),
    path('walk-in-book/',WalkInAppointmentBookingView.as_view(),name='walk-in-booking'),
    path('admin/list/',AdminAppointmentListView.as_view(),name='admin-appointment-list'),
]