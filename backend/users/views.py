from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.permissions import (
    AllowAny,
    IsAdminUser,
    IsAuthenticated,
)
from rest_framework.views import APIView
from rest_framework.response import Response

from .serializers import (
    RegisterSerializer,
    AdminUserSerializer,
    CustomTokenObtainPairSerializer,
    CurrentUserSerializer,
)

from .tasks import send_account_activation_email

from rest_framework_simplejwt.views import TokenObtainPairView

User = get_user_model()


# 1. User Registration API
class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


# 2. View Pending Users API
class PendingUsersView(generics.ListAPIView):
    serializer_class = AdminUserSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        return User.objects.filter(
            approval_status=User.ApprovalStatus.PENDING
        )


# 3. Approve / Reject User API
class UserApprovalView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        user = get_object_or_404(User, pk=pk)

        if user.approval_status != User.ApprovalStatus.PENDING:
            return Response(
                {"error": "User is not pending approval."},
                status=status.HTTP_400_BAD_REQUEST
            )

        action = request.data.get('action')

        if action == 'approve':
            user.approval_status = User.ApprovalStatus.APPROVED
            user.is_active = True

        elif action == 'reject':
            user.approval_status = User.ApprovalStatus.REJECTED
            user.is_active = False

        else:
            return Response(
                {"error": "Invalid action. Use approve or reject."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.save()

        # Queue activation email only after approval
        if action == 'approve':
            send_account_activation_email.delay(user.id)

        message = (
            "User approved successfully."
            if action == 'approve'
            else "User rejected successfully."
        )

        return Response(
            {
                "message": message,
                "username": user.username,
                "approval_status": user.approval_status
            },
            status=status.HTTP_200_OK
        )


# 4. Custom Login API
class CustomLoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
    permission_classes = [AllowAny]


# 5. Current Logged-in User API
class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = CurrentUserSerializer(request.user)
        return Response(serializer.data)
