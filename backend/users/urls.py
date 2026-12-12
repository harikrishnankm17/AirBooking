from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    RegisterView,
    PendingUsersView,
    UserApprovalView,
    CustomLoginView,
    CurrentUserView,
)

urlpatterns = [
    # Authentication
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', CustomLoginView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('me/', CurrentUserView.as_view(), name='current-user'),

    # Admin user management
    path(
        'admin/users/pending/',
        PendingUsersView.as_view(),
        name='pending-users'
    ),
    path(
        'admin/users/<int:pk>/approve/',
        UserApprovalView.as_view(),
        name='user-approval'
    ),
]
