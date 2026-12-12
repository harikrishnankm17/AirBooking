from rest_framework import generics
from rest_framework.permissions import IsAdminUser

from .models import Booking
from .admin_serializers import AdminBookingSerializer


class AdminBookingListView(generics.ListAPIView):
    serializer_class = AdminBookingSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        queryset = Booking.objects.select_related(
            'user',
            'flight'
        ).order_by('-created_at')

        booking_status = self.request.query_params.get('booking_status')
        payment_status = self.request.query_params.get('payment_status')

        if booking_status:
            queryset = queryset.filter(
                booking_status=booking_status.upper()
            )

        if payment_status:
            queryset = queryset.filter(
                payment_status=payment_status.upper()
            )

        return queryset
