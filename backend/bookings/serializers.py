from rest_framework import serializers

from .models import Booking


class BookingSerializer(serializers.ModelSerializer):

    flight_number = serializers.CharField(
        source='flight.flight_number',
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

    flight_status = serializers.CharField(
        source='flight.flight_status',
        read_only=True
    )

    departure_time = serializers.DateTimeField(
        source='flight.departure_time',
        read_only=True
    )

    arrival_time = serializers.DateTimeField(
        source='flight.arrival_time',
        read_only=True
    )

    class Meta:
        model = Booking
        fields = [
            'id',
            'booking_reference',
            'user',
            'flight',
            'flight_number',
            'departure_airport',
            'arrival_airport',
            'departure_time',
            'arrival_time',
            'flight_status',
            'seats_booked',
            'unit_price',
            'total_amount',
            'payment_status',
            'booking_status',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'booking_reference',
            'user',
            'unit_price',
            'total_amount',
            'payment_status',
            'booking_status',
            'created_at',
        ]
