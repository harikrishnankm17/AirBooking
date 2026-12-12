from django.urls import path
from .views import (
    AdminFlightListView,
    AdminFlightCreateView,
    AdminFlightUpdateView,
    AdminFlightStatusUpdateView,
)

urlpatterns = [
    path('', AdminFlightListView.as_view(), name='admin-flight-list'),
    path('create/', AdminFlightCreateView.as_view(), name='admin-flight-create'),
    path('<int:pk>/', AdminFlightUpdateView.as_view(), name='admin-flight-update'),
    path('<int:pk>/status/', AdminFlightStatusUpdateView.as_view(), name='admin-flight-status-update'),
]