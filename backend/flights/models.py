from django.db import models


class Flight(models.Model):

    class FlightStatus(models.TextChoices):
        SCHEDULED = 'SCHEDULED', 'Scheduled'
        ON_TIME = 'ON_TIME', 'On-time'
        DELAYED = 'DELAYED', 'Delayed'
        CANCELLED = 'CANCELLED', 'Cancelled'

    flight_number = models.CharField(max_length=20)
    airline = models.CharField(max_length=100)

    departure_airport = models.CharField(max_length=100)
    arrival_airport = models.CharField(max_length=100)

    departure_time = models.DateTimeField()
    arrival_time = models.DateTimeField()

    price = models.DecimalField(max_digits=10, decimal_places=2)

    total_seats = models.PositiveIntegerField()
    available_seats = models.PositiveIntegerField()

    flight_status = models.CharField(
        max_length=20,
        choices=FlightStatus.choices,
        default=FlightStatus.SCHEDULED
    )

    def __str__(self):
        return f"{self.flight_number} - {self.departure_airport} to {self.arrival_airport}"
