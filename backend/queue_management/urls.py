from django.urls import path
from .views import QueueEntryCreateView,QueueEntryListView, QueueEntryStatusUpdateView

urlpatterns = [
    path('generate/',QueueEntryCreateView.as_view(),name='generate-token'),
    path('list/',QueueEntryListView.as_view(),name='queue-list'),
    path('<int:pk>/status/',QueueEntryStatusUpdateView.as_view(),name='queue-status-update'),
]