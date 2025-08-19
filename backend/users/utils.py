# utils.py
import random
from django.core.mail import send_mail

def generate_otp():
    return str(random.randint(100000, 999999))

def send_otp_to_email(email, otp):
    subject = "Your Password Reset OTP"
    message = f"Use the following OTP to reset your password: {otp}"
    from_email = "bcaprograms000@gmail.com"
    recipient_list = [email]
    send_mail(subject, message, from_email, recipient_list)
