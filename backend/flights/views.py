from django.utils import timezone

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Flight
from .serializers import FlightSerializer
from .services.airlabs import get_flight_status


# List and search available future flights
class FlightListView(generics.ListAPIView):
    serializer_class = FlightSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        current_time = timezone.now()

        # Exclude flights that have already departed
        # and flights that have been cancelled.
        queryset = Flight.objects.filter(
            departure_time__gt=current_time
        ).exclude(
            flight_status='CANCELLED'
        )

        departure = self.request.query_params.get('departure')
        arrival = self.request.query_params.get('arrival')
        date = self.request.query_params.get('date')
        available_seats = self.request.query_params.get('available_seats')

        if departure:
            queryset = queryset.filter(
                departure_airport__icontains=departure
            )

        if arrival:
            queryset = queryset.filter(
                arrival_airport__icontains=arrival
            )

        if date:
            queryset = queryset.filter(
                departure_time__date=date
            )

        if available_seats:
            queryset = queryset.filter(
                available_seats__gte=available_seats
            )

        return queryset


# Retrieve flight details
class FlightDetailView(generics.RetrieveAPIView):
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer
    permission_classes = [IsAuthenticated]


# Create flights (Admin only)
class AdminFlightCreateView(generics.CreateAPIView):
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer
    permission_classes = [IsAdminUser]


# Update complete flight details (Admin only)
class AdminFlightUpdateView(generics.UpdateAPIView):
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer
    permission_classes = [IsAdminUser]


# Update flight status (Admin only)
class AdminFlightStatusUpdateView(APIView):
    permission_classes = [IsAdminUser]

    def put(self, request, pk):
        try:
            flight = Flight.objects.get(pk=pk)
        except Flight.DoesNotExist:
            return Response(
                {"error": "Flight not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        new_status = request.data.get('flight_status')

        valid_statuses = [
            choice[0] for choice in Flight.FlightStatus.choices
        ]

        if new_status not in valid_statuses:
            return Response(
                {
                    "error": "Invalid flight status.",
                    "valid_statuses": valid_statuses
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        flight.flight_status = new_status
        flight.save(update_fields=['flight_status'])

        return Response(
            {
                "message": "Flight status updated successfully.",
                "flight_number": flight.flight_number,
                "flight_status": flight.flight_status
            },
            status=status.HTTP_200_OK
        )


# List flights for Admin
class AdminFlightListView(generics.ListAPIView):
    queryset = Flight.objects.all().order_by('id')
    serializer_class = FlightSerializer
    permission_classes = [IsAdminUser]


# Fetch live flight information from AirLabs
class FlightLiveStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        flight_number = request.query_params.get('flight_number')

        if not flight_number:
            return Response(
                {"error": "flight_number query parameter is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            live_data = get_flight_status(flight_number)

            if live_data:
                return Response(
                    {
                        "source": "AirLabs",
                        "is_live": True,
                        "flight": live_data
                    },
                    status=status.HTTP_200_OK
                )

            # Fall back to the local database for demo flights
            local_flight = Flight.objects.filter(
                flight_number__iexact=flight_number.strip()
            ).first()

            if local_flight:
                return Response(
                    {
                        "source": "AirBooking Database",
                        "is_live": False,
                        "message": (
                            "Live information unavailable. "
                            "Showing stored flight status."
                        ),
                        "flight": {
                            "flight_number": local_flight.flight_number,
                            "airline": local_flight.airline,
                            "flight_status": local_flight.flight_status,
                            "departure_airport": local_flight.departure_airport,
                            "arrival_airport": local_flight.arrival_airport,
                            "departure_time": local_flight.departure_time,
                            "arrival_time": local_flight.arrival_time,
                        }
                    },
                    status=status.HTTP_200_OK
                )

            return Response(
                {
                    "error": (
                        "Flight not found in AirLabs or "
                        "AirBooking database."
                    )
                },
                status=status.HTTP_404_NOT_FOUND
            )

        except ValueError as error:
            return Response(
                {"error": str(error)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        except Exception:
            return Response(
                {
                    "error": (
                        "Unable to retrieve flight information from AirLabs."
                    )
                },
                status=status.HTTP_502_BAD_GATEWAY
            )
