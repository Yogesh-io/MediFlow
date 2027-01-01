from django.urls import path

from .views import (
    MedicalRecordCreateView,
    DoctorMedicalRecordListView,PatientMedicalHistoryView,
)

urlpatterns = [
    path('create/',MedicalRecordCreateView.as_view(),name='medical-record-create'),
    path('my-records/',DoctorMedicalRecordListView.as_view(),name='doctor-medical-records'),
    path('my-history/',PatientMedicalHistoryView.as_view(),name='patient-medical-history'),
]