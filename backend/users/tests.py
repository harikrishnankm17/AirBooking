from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class UserAuthenticationTests(APITestCase):

    def setUp(self):
        self.register_url = reverse("register")
        self.login_url = reverse("login")

        self.password = "K7!mQ2#vR9@p"

    def test_user_can_register_with_pending_status(self):
        response = self.client.post(
            self.register_url,
            {
                "username": "newuser",
                "email": "newuser@example.com",
                "password": self.password,
                "first_name": "New",
                "last_name": "User",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        user = User.objects.get(username="newuser")

        self.assertEqual(
            user.approval_status,
            User.ApprovalStatus.PENDING,
        )

    def test_pending_user_cannot_login(self):
        User.objects.create_user(
            username="pendinguser",
            email="pending@example.com",
            password=self.password,
            approval_status=User.ApprovalStatus.PENDING,
        )

        response = self.client.post(
            self.login_url,
            {
                "username": "pendinguser",
                "password": self.password,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_approved_user_can_login(self):
        User.objects.create_user(
            username="approveduser",
            email="approved@example.com",
            password=self.password,
            approval_status=User.ApprovalStatus.APPROVED,
            is_active=True,
        )

        response = self.client.post(
            self.login_url,
            {
                "username": "approveduser",
                "password": self.password,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_approved_user_can_login_with_email(self):
        User.objects.create_user(
            username="emailuser",
            email="emailuser@example.com",
            password=self.password,
            approval_status=User.ApprovalStatus.APPROVED,
            is_active=True,
        )

        response = self.client.post(
            self.login_url,
            {
                "username": "emailuser@example.com",
                "password": self.password,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    @patch("users.views.send_account_activation_email.delay")
    def test_admin_can_approve_pending_user(self, mock_email):
        admin = User.objects.create_superuser(
            username="adminuser",
            email="admin@example.com",
            password=self.password,
        )

        user = User.objects.create_user(
            username="waitinguser",
            email="waiting@example.com",
            password=self.password,
            approval_status=User.ApprovalStatus.PENDING,
        )

        self.client.force_authenticate(user=admin)

        approval_url = reverse(
            "user-approval",
            kwargs={"pk": user.pk},
        )

        response = self.client.post(
            approval_url,
            {"action": "approve"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        user.refresh_from_db()

        self.assertEqual(
            user.approval_status,
            User.ApprovalStatus.APPROVED,
        )
        self.assertTrue(user.is_active)
        mock_email.assert_called_once_with(user.id)

    def test_normal_user_cannot_approve_another_user(self):
        normal_user = User.objects.create_user(
            username="normaluser",
            email="normal@example.com",
            password=self.password,
        )

        pending_user = User.objects.create_user(
            username="anotheruser",
            email="another@example.com",
            password=self.password,
            approval_status=User.ApprovalStatus.PENDING,
        )

        self.client.force_authenticate(user=normal_user)

        approval_url = reverse(
            "user-approval",
            kwargs={"pk": pending_user.pk},
        )

        response = self.client.post(
            approval_url,
            {"action": "approve"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )

        pending_user.refresh_from_db()

        self.assertEqual(
            pending_user.approval_status,
            User.ApprovalStatus.PENDING,
        )
