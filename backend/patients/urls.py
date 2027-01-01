from django.urls import path
from .views import (PatientProfileView,ReceptionistPatientRegistrationView,AdminPatientListView)

urlpatterns = [
    path('profile/',PatientProfileView.as_view(),name='patient-profile'),
    path('register/',ReceptionistPatientRegistrationView.as_view(),name='receptionist-patient-register'),
    path('admin/list/',AdminPatientListView.as_view(),name='admin-patient-list'),
]