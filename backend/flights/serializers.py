from django.utils import timezone
from rest_framework import serializers

from .models import Flight


class FlightSerializer(serializers.ModelSerializer):

    class Meta:
        model = Flight
        fields = '__all__'

    def validate(self, attrs):
        departure_time = attrs.get(
            'departure_time',
            self.instance.departure_time if self.instance else None
        )

        arrival_time = attrs.get(
            'arrival_time',
            self.instance.arrival_time if self.instance else None
        )

        total_seats = attrs.get(
            'total_seats',
            self.instance.total_seats if self.instance else None
        )

        available_seats = attrs.get(
            'available_seats',
            self.instance.available_seats if self.instance else None
        )

        # Reject past departure dates on creation or when changing departure.
        departure_changed = (
            self.instance is None
            or departure_time != self.instance.departure_time
        )

        if (
            departure_time
            and departure_changed
            and departure_time <= timezone.now()
        ):
            raise serializers.ValidationError({
                'departure_time': 'Departure date and time must be in the future.'
            })

        # Arrival must be after departure.
        if (
            departure_time
            and arrival_time
            and arrival_time <= departure_time
        ):
            raise serializers.ValidationError({
                'arrival_time': 'Arrival must be after departure.'
            })

        # Available seats cannot exceed total seats.
        if (
            total_seats is not None
            and available_seats is not None
            and available_seats > total_seats
        ):
            raise serializers.ValidationError({
                'available_seats': 'Available seats cannot exceed total seats.'
            })

        return attrs
