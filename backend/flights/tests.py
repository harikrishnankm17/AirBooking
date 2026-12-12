from datetime import timedelta
from decimal import Decimal
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone

from rest_framework import status
from rest_framework.test import APITestCase

from .models import Flight

User = get_user_model()


class FlightAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="flightuser",
            email="flightuser@example.com",
            password="TestPass123!"
        )

        self.client.force_authenticate(user=self.user)

        departure = timezone.now() + timedelta(days=10)

        self.flight = Flight.objects.create(
            flight_number="TEST201",
            airline="Test Airways",
            departure_airport="COK",
            arrival_airport="BLR",
            departure_time=departure,
            arrival_time=departure + timedelta(hours=2),
            price=Decimal("4500.00"),
            total_seats=100,
            available_seats=80,
        )

        self.other_flight = Flight.objects.create(
            flight_number="TEST202",
            airline="Demo Airlines",
            departure_airport="BLR",
            arrival_airport="DEL",
            departure_time=departure + timedelta(days=1),
            arrival_time=departure + timedelta(days=1, hours=3),
            price=Decimal("6000.00"),
            total_seats=120,
            available_seats=100,
        )

    def test_authenticated_user_can_search_flights(self):
        url = reverse("flight-search")

        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)

    def test_flight_search_filters_by_departure_and_arrival(self):
        url = reverse("flight-search")

        response = self.client.get(
            url,
            {
                "departure": "COK",
                "arrival": "BLR",
            }
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["flight_number"], "TEST201")

    def test_flight_search_filters_by_available_seats(self):
        url = reverse("flight-search")

        response = self.client.get(
            url,
            {"available_seats": 90}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["flight_number"], "TEST202")

    def test_authenticated_user_can_view_flight_details(self):
        url = reverse(
            "flight-detail",
            kwargs={"pk": self.flight.pk}
        )

        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["flight_number"], "TEST201")

    def test_unauthenticated_user_cannot_search_flights(self):
        self.client.force_authenticate(user=None)

        url = reverse("flight-search")
        response = self.client.get(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    @patch("flights.views.get_flight_status", return_value=None)
    def test_live_status_falls_back_to_local_database(self, mock_status):
        url = reverse("flight-live-status")

        response = self.client.get(
            url,
            {"flight_number": "TEST201"}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            response.data["source"],
            "AirBooking Database"
        )
        self.assertFalse(response.data["is_live"])
        self.assertEqual(
            response.data["flight"]["flight_number"],
            "TEST201"
        )

        mock_status.assert_called_once_with("TEST201")

    @patch("flights.views.get_flight_status", return_value=None)
    def test_live_status_returns_404_for_unknown_flight(self, mock_status):
        url = reverse("flight-live-status")

        response = self.client.get(
            url,
            {"flight_number": "UNKNOWN999"}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )
