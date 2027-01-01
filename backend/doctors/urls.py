from django.urls import path

from .views import (DoctorCreateView,DoctorProfileView,AvailableDoctorListView,AdminDoctorListView,)

urlpatterns = [
    path('create/',DoctorCreateView.as_view(),name='doctor-create'),
    path('profile/',DoctorProfileView.as_view(),name='doctor-profile'),
    path('available/',AvailableDoctorListView.as_view(),name='available-doctors'),
    path('admin/list/',AdminDoctorListView.as_view(),name='admin-doctor-list'),
]