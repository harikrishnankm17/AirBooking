from django.urls import path

from .views import PendingUsersView, UserApprovalView

urlpatterns = [
    path('users/pending/', PendingUsersView.as_view(), name='pending-users'),
    path('users/<int:pk>/approve/', UserApprovalView.as_view(), name='user-approval'),
]
