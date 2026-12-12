from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings
from .models import User


@shared_task
def send_account_activation_email(user_id):
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return "User not found."

    if user.approval_status != User.ApprovalStatus.APPROVED:
        return "User is not approved."

    subject = "Your AirBooking Account Has Been Approved!"

    message = f"""
Hello {user.first_name or user.username},

Good news! Your AirBooking account has been approved.

You can now log in and start booking flights.

Thank you,
AirBooking Team
"""

    send_mail(
        subject,
        message,
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        fail_silently=False,
    )

    return "Activation email sent successfully."