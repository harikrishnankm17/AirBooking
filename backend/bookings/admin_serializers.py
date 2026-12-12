from rest_framework import serializers

from .models import Booking


class AdminBookingSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    customer_email = serializers.EmailField(
        source='user.email',
        read_only=True
    )

    flight_number = serializers.CharField(
        source='flight.flight_number',
        read_only=True
    )

    airline = serializers.CharField(
        source='flight.airline',
        read_only=True
    )

    departure_airport = serializers.CharField(
        source='flight.departure_airport',
        read_only=True
    )

    arrival_airport = serializers.CharField(
        source='flight.arrival_airport',
        read_only=True
    )

    departure_time = serializers.DateTimeField(
        source='flight.departure_time',
        read_only=True
    )

    class Meta:
        model = Booking
        fields = [
            'id',
            'booking_reference',
            'user',
            'username',
            'customer_email',
            'flight',
            'flight_number',
            'airline',
            'departure_airport',
            'arrival_airport',
            'departure_time',
            'seats_booked',
            'unit_price',
            'total_amount',
            'payment_status',
            'booking_status',
            'created_at',
        ]
