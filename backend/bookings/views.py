from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from flights.models import Flight
from .models import Booking
from .serializers import BookingSerializer


class BookingListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        bookings = Booking.objects.filter(
            user=request.user
        ).select_related('flight').order_by('-created_at')

        serializer = BookingSerializer(bookings, many=True)

        return Response(serializer.data)

    @transaction.atomic
    def post(self, request):
        flight_id = request.data.get('flight')
        seats_booked = request.data.get('seats_booked')

        if not flight_id or seats_booked is None:
            return Response(
                {"error": "Flight and seats_booked are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            seats_booked = int(seats_booked)
        except (ValueError, TypeError):
            return Response(
                {"error": "seats_booked must be a valid integer."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if seats_booked <= 0:
            return Response(
                {"error": "At least one seat must be booked."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if seats_booked > 6:
            return Response(
                {"error": "You can book a maximum of 6 seats per booking."},
                status=status.HTTP_400_BAD_REQUEST
            )

        flight = get_object_or_404(
            Flight.objects.select_for_update(),
            pk=flight_id
        )

        # Prevent booking flights that have already departed.
        if flight.departure_time <= timezone.now():
            return Response(
                {
                    "error": (
                        "This flight has already departed. "
                        "Booking is no longer available."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if flight.flight_status == Flight.FlightStatus.CANCELLED:
            return Response(
                {"error": "This flight is cancelled."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if flight.available_seats < seats_booked:
            return Response(
                {"error": "Not enough seats available."},
                status=status.HTTP_400_BAD_REQUEST
            )

        total_amount = flight.price * seats_booked

        # Simulated payment: assume payment succeeds.
        booking = Booking.objects.create(
            user=request.user,
            flight=flight,
            seats_booked=seats_booked,
            unit_price=flight.price,
            total_amount=total_amount,
            payment_status=Booking.PaymentStatus.PAID,
            booking_status=Booking.BookingStatus.CONFIRMED
        )

        flight.available_seats -= seats_booked
        flight.save(update_fields=['available_seats'])

        serializer = BookingSerializer(booking)

        return Response(
            {
                "message": "Booking confirmed successfully.",
                "booking": serializer.data
            },
            status=status.HTTP_201_CREATED
        )


class BookingDetailView(generics.RetrieveAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Booking.objects.filter(
            user=self.request.user
        ).select_related('flight')


class BookingCancelView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, pk):

        # Lock the booking so simultaneous cancellation requests
        # cannot restore the same seats twice.
        booking = get_object_or_404(
            Booking.objects.select_for_update().filter(
                user=request.user
            ),
            pk=pk
        )

        if booking.booking_status == Booking.BookingStatus.CANCELLED:
            return Response(
                {"error": "This booking is already cancelled."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Prevent cancellation after departure.
        if booking.flight.departure_time <= timezone.now():
            return Response(
                {"error": "Cannot cancel a flight that has already departed."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Lock the flight before restoring its seats.
        flight = Flight.objects.select_for_update().get(
            pk=booking.flight_id
        )

        # Restore seats without exceeding total capacity.
        flight.available_seats = min(
            flight.total_seats,
            flight.available_seats + booking.seats_booked
        )

        flight.save(update_fields=['available_seats'])

        booking.booking_status = Booking.BookingStatus.CANCELLED
        booking.save(update_fields=['booking_status'])

        return Response(
            {
                "message": "Booking cancelled successfully.",
                "booking": BookingSerializer(booking).data
            },
            status=status.HTTP_200_OK
        )
