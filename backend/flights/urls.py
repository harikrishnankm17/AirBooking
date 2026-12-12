from django.urls import path

from .views import (
    FlightListView,
    FlightDetailView,
    FlightLiveStatusView,
)

urlpatterns = [
    path('', FlightListView.as_view(), name='flight-list'),
    path('search/', FlightListView.as_view(), name='flight-search'),
    path('live-status/', FlightLiveStatusView.as_view(), name='flight-live-status'),
    path('<int:pk>/', FlightDetailView.as_view(), name='flight-detail'),
]
