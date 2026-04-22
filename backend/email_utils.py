import smtplib
from email.message import EmailMessage
import os
from dotenv import load_dotenv

load_dotenv()

EMAIL_ADDRESS = os.getenv("EMAIL_ADDRESS")
EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD")


# ---------------- OTP EMAIL ----------------
def send_otp_email(to_email: str, otp: str):
    # Check if email credentials are set
    if not EMAIL_ADDRESS or not EMAIL_PASSWORD:
        raise ValueError("EMAIL_ADDRESS and EMAIL_PASSWORD must be set in .env file")
    
    msg = EmailMessage()
    msg["Subject"] = "🔐 Your OTP Verification Code"
    msg["From"] = EMAIL_ADDRESS
    msg["To"] = to_email

    msg.set_content(f"""
Hello,

Your OTP verification code is:

🔑 OTP: {otp}

Please do not share this code with anyone.

Thanks,
Hospital Queue Management System
""")

    try:
        with smtplib.SMTP("smtp.gmail.com", 587) as server:
         server.starttls()
         server.login(EMAIL_ADDRESS, EMAIL_PASSWORD)
         server.send_message(msg)
        print(f"OTP email sent successfully to {to_email}")
    except smtplib.SMTPAuthenticationError:
        raise ValueError("Email authentication failed. Please check EMAIL_ADDRESS and EMAIL_PASSWORD in .env file")
    except smtplib.SMTPException as e:
        raise ValueError(f"Failed to send email: {str(e)}")
    except Exception as e:
        raise ValueError(f"Unexpected error sending email: {str(e)}")


# ---------------- TOKEN BOOKED EMAIL ----------------
def send_token_booked_email(
    to_email: str,
    department: str,
    token_number: int,
    priority: str
):
    # Check if email credentials are set
    if not EMAIL_ADDRESS or not EMAIL_PASSWORD:
        print("Warning: EMAIL_ADDRESS and EMAIL_PASSWORD not set. Skipping email.")
        return
    
    msg = EmailMessage()
    msg["Subject"] = "✅ Token Booked Successfully"
    msg["From"] = EMAIL_ADDRESS
    msg["To"] = to_email

    msg.set_content(f"""
Hello,

Your hospital token has been booked successfully.

🏥 Department : {department}
🎫 Token No   : {token_number}
🚨 Priority   : {priority}
⏳ Status     : Waiting

Please be available when your token is called.

Thank you,
Hospital Queue Management System
""")

    try:
        with smtplib.SMTP("smtp.gmail.com", 587) as server:
         server.starttls()
         server.login(EMAIL_ADDRESS, EMAIL_PASSWORD)
         server.send_message(msg)
         print(f"Token booked email sent successfully to {to_email}")
    except Exception as e:
        print(f"Warning: Failed to send token booked email: {str(e)}")
        # Don't raise error for token booked email - it's not critical


# ---------------- TOKEN BOOKED EMAIL TO HOSPITAL ----------------
def send_token_booked_email_to_hospital(
    hospital_email: str,
    patient_email: str,
    department: str,
    token_number: int,
    priority: str,
    condition: str
):
    """Send email to hospital when a new token is booked."""
    if not EMAIL_ADDRESS or not EMAIL_PASSWORD:
        print("Warning: EMAIL_ADDRESS and EMAIL_PASSWORD not set. Skipping hospital email.")
        return
    
    msg = EmailMessage()
    msg["Subject"] = f"🎫 New Token Booked - {department} - Token #{token_number}"
    msg["From"] = EMAIL_ADDRESS
    msg["To"] = hospital_email

    msg.set_content(f"""
Hello Hospital Staff,

A new token has been booked in your system.

📋 Token Details:
🏥 Department : {department}
🎫 Token No   : {token_number}
🚨 Priority   : {priority}
👤 Patient    : {patient_email}
🏥 Condition  : {condition}
⏳ Status     : Waiting

Please prepare for the patient's arrival.

Thank you,
Hospital Queue Management System
""")

    try:
        with smtplib.SMTP("smtp.gmail.com", 587) as server:
            server.starttls()
            server.login(EMAIL_ADDRESS, EMAIL_PASSWORD)
            server.send_message(msg)
            print(f"Token booked email sent successfully to hospital: {hospital_email}")
    except Exception as e:
        print(f"Warning: Failed to send token booked email to hospital: {str(e)}")

     # ---------------- DOCTOR NOTES EMAIL TO PATIENT ----------------
def send_doctor_notes_to_patient(to_email: str, notes: str):
    # Check if email credentials are set
    if not EMAIL_ADDRESS or not EMAIL_PASSWORD:
        print("Warning: EMAIL_ADDRESS and EMAIL_PASSWORD not set. Skipping doctor notes email.")
        return

    msg = EmailMessage()
    msg["Subject"] = "🩺 Doctor Consultation Notes"
    msg["From"] = EMAIL_ADDRESS
    msg["To"] = to_email

    msg.set_content(f"""
Hello,

Your doctor has added consultation notes for you:

📝 Notes:
{notes}

Please follow the doctor's advice carefully.

Regards,
Hospital Queue Management System
""")

    try:
        with smtplib.SMTP("smtp.gmail.com", 587) as server:
            server.starttls()
            server.login(EMAIL_ADDRESS, EMAIL_PASSWORD)
            server.send_message(msg)
            print(f"Doctor notes email sent successfully to {to_email}")
    except Exception as e:
        print(f"Warning: Failed to send doctor notes email: {str(e)}")
