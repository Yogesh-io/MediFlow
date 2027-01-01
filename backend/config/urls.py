"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""

from django.contrib import admin
from django.urls import path, include
from accounts.views import (
    ProfileView,
    AdminDashboardView,
    PatientRegistrationView,
    WalkInPatientActivationView
)

from rest_framework_simplejwt.views import (TokenObtainPairView,TokenRefreshView,)

urlpatterns = [
    path('admin/', admin.site.urls),

    # JWT Authentication APIs
    path('api/auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/auth/profile/', ProfileView.as_view(), name='profile'),
    path('api/admin/dashboard/',AdminDashboardView.as_view(),name='admin-dashboard'),
    path('api/auth/register/',PatientRegistrationView.as_view(),name='patient-register'),
    path('api/patients/', include('patients.urls')),
    path('api/doctors/', include('doctors.urls')),
    path('api/appointments/', include('appointments.urls')),
    path('api/queue/',include('queue_management.urls')),
    path('api/medical-records/',include('medical_records.urls')),
    path('api/analytics/',include('analytics.urls')),
    path('api/notifications/',include('notifications.urls')),
    path('api/ai/',include('ai_assistant.urls')),
    path('api/auth/activate-walkin/',WalkInPatientActivationView.as_view(),name='activate-walkin'),


]
