from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),

    # Authentication
    path('api/auth/', include('users.urls')),
    path('api/admin/', include('users.admin_urls')),

    # Flights
    path('api/flights/', include('flights.urls')),
    path('api/admin/flights/', include('flights.admin_urls')),

    # Bookings
    path('api/bookings/', include('bookings.urls')),
    path('api/admin/bookings/', include('bookings.admin_urls')),
]
