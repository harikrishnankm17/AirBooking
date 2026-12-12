from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone

from rest_framework.test import APITestCase
from rest_framework import status

from flights.models import Flight
from bookings.models import Booking


User = get_user_model()


class BookingAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="bookinguser",
            email="bookinguser@example.com",
            password="TestPass123!"
        )

        self.client.force_authenticate(user=self.user)

        departure = timezone.now() + timedelta(days=7)

        self.flight = Flight.objects.create(
            flight_number="TEST101",
            airline="Test Airways",
            departure_airport="COK",
            arrival_airport="BLR",
            departure_time=departure,
            arrival_time=departure + timedelta(hours=2),
            price=Decimal("5000.00"),
            total_seats=10,
            available_seats=10,
        )

        self.booking_url = reverse("booking-list-create")

    def test_authenticated_user_can_create_booking(self):
        response = self.client.post(
            self.booking_url,
            {
                "flight": self.flight.id,
                "seats_booked": 2,
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        self.flight.refresh_from_db()

        self.assertEqual(self.flight.available_seats, 8)

        booking = Booking.objects.get(user=self.user)

        self.assertEqual(booking.seats_booked, 2)
        self.assertEqual(booking.total_amount, Decimal("10000.00"))
        self.assertEqual(
            booking.booking_status,
            Booking.BookingStatus.CONFIRMED
        )

    def test_booking_rejects_more_than_six_seats(self):
        response = self.client.post(
            self.booking_url,
            {
                "flight": self.flight.id,
                "seats_booked": 7,
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

        self.flight.refresh_from_db()
        self.assertEqual(self.flight.available_seats, 10)
        self.assertEqual(Booking.objects.count(), 0)

    def test_booking_rejects_insufficient_seats(self):
        response = self.client.post(
            self.booking_url,
            {
                "flight": self.flight.id,
                "seats_booked": 11,
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

        self.flight.refresh_from_db()
        self.assertEqual(self.flight.available_seats, 10)
        self.assertEqual(Booking.objects.count(), 0)

    def test_user_can_cancel_booking_and_restore_seats(self):
        booking = Booking.objects.create(
            user=self.user,
            flight=self.flight,
            seats_booked=2,
            unit_price=self.flight.price,
            total_amount=Decimal("10000.00"),
            payment_status=Booking.PaymentStatus.PAID,
            booking_status=Booking.BookingStatus.CONFIRMED,
        )

        self.flight.available_seats = 8
        self.flight.save(update_fields=["available_seats"])

        cancel_url = reverse(
            "booking-cancel",
            kwargs={"pk": booking.pk}
        )

        response = self.client.post(cancel_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        booking.refresh_from_db()
        self.flight.refresh_from_db()

        self.assertEqual(
            booking.booking_status,
            Booking.BookingStatus.CANCELLED
        )
        self.assertEqual(self.flight.available_seats, 10)

    def test_user_cannot_cancel_another_users_booking(self):
        other_user = User.objects.create_user(
            username="otheruser",
            email="otheruser@example.com",
            password="TestPass123!"
        )

        booking = Booking.objects.create(
            user=other_user,
            flight=self.flight,
            seats_booked=1,
            unit_price=self.flight.price,
            total_amount=self.flight.price,
            payment_status=Booking.PaymentStatus.PAID,
            booking_status=Booking.BookingStatus.CONFIRMED,
        )

        cancel_url = reverse(
            "booking-cancel",
            kwargs={"pk": booking.pk}
        )

        response = self.client.post(cancel_url)

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

        booking.refresh_from_db()
        self.assertEqual(
            booking.booking_status,
            Booking.BookingStatus.CONFIRMED
        )
