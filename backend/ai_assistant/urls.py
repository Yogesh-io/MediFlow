from django.urls import path
from .views import AISummaryAPIView

urlpatterns = [
    path('summarize/',AISummaryAPIView.as_view(),name='ai-summary'),
]