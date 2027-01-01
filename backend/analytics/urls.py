from django.urls import path
from .views import (AdminAnalyticsDashboardView, MonthlyAnalyticsView,RevenueAnalyticsView,)

urlpatterns = [
    path('dashboard/',AdminAnalyticsDashboardView.as_view(),name='admin-analytics-dashboard'),
    path('monthly/',MonthlyAnalyticsView.as_view(),name='monthly-analytics'),
    path('revenue/',RevenueAnalyticsView.as_view(),name='revenue-analytics'),
]