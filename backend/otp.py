import random
import time

otp_store = {}

def generate_otp(email: str):
    otp = str(random.randint(100000, 999999))
    otp_store[email] = {
        "otp": otp,
        "expiry": time.time() + 300  # 5 minutes
    }
    return otp

def verify_otp(email: str, user_otp: str):
    data = otp_store.get(email)

    if not data:
        return False

    if time.time() > data["expiry"]:
        return False

    return data["otp"] == user_otp
