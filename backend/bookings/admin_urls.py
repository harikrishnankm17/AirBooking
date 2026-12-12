from django.urls import path

from .admin_views import AdminBookingListView

urlpatterns = [
    path('', AdminBookingListView.as_view(), name='admin-booking-list'),
]
