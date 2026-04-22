from datetime import datetime
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from fastapi import Body


from email_utils import send_otp_email, send_token_booked_email, send_token_booked_email_to_hospital
from otp import generate_otp, verify_otp
from jwt_utils import create_jwt
from auth import get_current_user, get_current_hospital, get_current_doctor
from password_utils import hash_password, verify_password
from email_utils import send_doctor_notes_to_patient



from database import users, tokens, consultations, payments

app = FastAPI(title="Digital Queue Management API")

# ---------------- CORS ----------------
app.add_middleware(
    CORSMiddleware,
     allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- ROOT ----------------
@app.get("/")
def root():
    return {"status": "Backend running"}

# ---------------- REQUEST MODELS ----------------

class EmailRequest(BaseModel):
    email: str
    type: str | None = None  # Optional: "hospital" or "doctor" for new account creation

class HospitalRegisterRequest(BaseModel):
    hospital_name: str  # e.g., "Apollo", "AIIMS" -> becomes apollo@hospital.com
    password: str

class HospitalLoginRequest(BaseModel):
    email: str
    password: str

class DoctorLoginRequest(BaseModel):
    email: str
    password: str

class DoctorRegisterRequest(BaseModel):
    doctor_name: str
    department: str
    password: str

class VerifyOtp(BaseModel):
    email: str
    otp: str
    type: str = "login"   # login / hospital

class ProfileModel(BaseModel):
    name: str
    age: int
    gender: str

class BookTokenRequest(BaseModel):
    department: str
    condition: str
    symptoms: str | None = None

class CallNextRequest(BaseModel):
    department: str

class CompleteTokenRequest(BaseModel):
    department: str
    token_number: int


class ConsultationReport(BaseModel):
    department: str
    token_number: int
    patient_email: str
    diagnosis: str
    prescription: str | None = None
    tests_advised: str | None = None
    notes: str | None = None

class CreatePaymentRequest(BaseModel):
    consultation_id: str  # MongoDB _id of consultation
    amount: float
    payment_method: str  # "card", "upi", "cash", etc.

class UpdatePaymentRequest(BaseModel):
    payment_id: str
    status: str  # "paid", "failed", "refunded"

# ---------------- OTP ----------------

@app.post("/register/send-otp")
def register_send_otp(data: EmailRequest):
    # Patient registration - allow any email (Gmail, etc.)
    # But reject @hospital.com emails for patient registration
    if data.email.endswith("@hospital.com"):
        raise HTTPException(400, "Please use regular email (Gmail, etc.) for patient registration. @hospital.com emails are reserved for hospital staff.")
    
    existing_user = users.find_one({"email": data.email})
    if existing_user:
        raise HTTPException(409, f"Email {data.email} is already registered. Please use the login page instead.")

    try:
        otp = generate_otp(data.email)
        send_otp_email(data.email, otp)
        return {"message": "OTP sent successfully"}
    except Exception as e:
        print(f"Error sending OTP email: {str(e)}")
        raise HTTPException(500, f"Failed to send OTP email: {str(e)}")

@app.post("/login/send-otp")
def login_send_otp(data: EmailRequest):
    # Email validation based on type
    if data.type == "doctor":
        # Doctor must use @hospital.com email
        if not data.email.endswith("@hospital.com"):
            raise HTTPException(400, "Doctors must use @hospital.com email address. Please contact hospital administration for your email.")
    
    if data.type == "hospital":
        # Hospital must use @hospital.com email
        if not data.email.endswith("@hospital.com"):
            raise HTTPException(400, "Hospitals must use @hospital.com email address. Please use your hospital-provided email.")
    
    # For hospital/doctor, allow sending OTP even if user doesn't exist
    # (user will be created during verify-otp with correct role)
    if data.type not in ["hospital", "doctor"]:
        # For regular patient login, user must exist
        if not users.find_one({"email": data.email}):
            raise HTTPException(404, "User not found")

    try:
        otp = generate_otp(data.email)
        send_otp_email(data.email, otp)
        return {"message": "OTP sent successfully"}
    except Exception as e:
        print(f"Error sending OTP email: {str(e)}")
        raise HTTPException(500, f"Failed to send OTP email: {str(e)}")

@app.post("/hospital/register")
def hospital_register(data: HospitalRegisterRequest):
    """Register a new hospital - auto-generates @hospital.com email with password"""
    # Convert hospital name to email format (lowercase, replace spaces with underscores)
    hospital_name_clean = data.hospital_name.lower().replace(" ", "_").replace("-", "_")
    hospital_email = f"{hospital_name_clean}@hospital.com"
    
    # Check if email already exists
    if users.find_one({"email": hospital_email}):
        raise HTTPException(409, f"Hospital email {hospital_email} already exists. Please use login instead.")
    
    # Validate password length
    if len(data.password) < 6:
        raise HTTPException(400, "Password must be at least 6 characters long")
    
    # Hash password
    hashed_password = hash_password(data.password)
    
    # Create hospital user
    users.insert_one({
        "email": hospital_email,
        "password": hashed_password,
        "role": "hospital",
        "hospital_name": data.hospital_name,
        "created_at": datetime.utcnow()
    })
    
    return {
        "message": "Hospital registered successfully",
        "hospital_email": hospital_email,
        "note": "Please use this email and password to login"
    }

@app.post("/hospital/login")
def hospital_login(data: HospitalLoginRequest):
    """Hospital login with email and password"""
    # Validate email format
    if not data.email.endswith("@hospital.com"):
        raise HTTPException(400, "Hospitals must use @hospital.com email address.")
    
    # Find hospital user
    hospital = users.find_one({"email": data.email})
    if not hospital:
        raise HTTPException(404, "Hospital not found. Please register first.")
    
    # Check role
    if hospital.get("role") != "hospital":
        raise HTTPException(403, "This account is not a hospital account.")
    
    # Verify password
    if not hospital.get("password"):
        raise HTTPException(400, "Password not set. Please contact administrator.")
    
    if not verify_password(data.password, hospital["password"]):
        raise HTTPException(401, "Invalid password.")
    
    # Generate JWT token
    token = create_jwt(data.email)
    
    return {
        "message": "Login successful",
        "token": token,
        "role": "hospital",
        "email": data.email
    }

@app.post("/doctor/register")
def doctor_register(data: DoctorRegisterRequest):
    """Register a new doctor - auto-generates @hospital.com email with password"""
    # Convert doctor name to email format (lowercase, replace spaces with underscores)
    doctor_name_clean = data.doctor_name.lower().replace(" ", "_").replace("-", "_")
    doctor_email = f"dr.{doctor_name_clean}@hospital.com"
    
    # Check if email already exists
    if users.find_one({"email": doctor_email}):
        raise HTTPException(409, f"Doctor email {doctor_email} already exists. Please use login instead.")
    
    # Validate password length
    if len(data.password) < 6:
        raise HTTPException(400, "Password must be at least 6 characters long")
    
    # Hash password
    hashed_password = hash_password(data.password)
    
    # Create doctor user
    users.insert_one({
        "email": doctor_email,
        "password": hashed_password,
        "role": "doctor",
        "doctor_name": data.doctor_name,
        "department": data.department,
        "created_at": datetime.utcnow()
    })
    
    return {
        "message": "Doctor registered successfully",
        "doctor_email": doctor_email,
        "note": "Please use this email and password to login"
    }

@app.post("/doctor/login")
def doctor_login(data: DoctorLoginRequest):
    """Doctor login with email and password"""
    # Validate email format
    if not data.email.endswith("@hospital.com") and not "@" in data.email:
        raise HTTPException(400, "Doctors must use @hospital.com email address.")
    
    # Find doctor user
    doctor = users.find_one({"email": data.email})
    if not doctor:
        raise HTTPException(404, "Doctor not found. Please register first.")
    
    # Check role
    if doctor.get("role") != "doctor":
        raise HTTPException(403, "This account is not a doctor account.")
    
    # Verify password
    if not doctor.get("password"):
        raise HTTPException(400, "Password not set. Please contact administrator.")
    
    if not verify_password(data.password, doctor["password"]):
        raise HTTPException(401, "Invalid password.")
    
    # Generate JWT token
    token = create_jwt(data.email)
    
    return {
        "message": "Login successful",
        "token": token,
        "role": "doctor",
        "email": data.email
    }

@app.post("/doctor/add-notes")
def doctor_add_notes(
    token_id: int = Body(...),
    notes: str = Body(...)
):
    cursor = conn.cursor()

    # 1️⃣ Patient email fetch cheyyi (token nundi)
    cursor.execute("""
        SELECT patients.email
        FROM tokens
        JOIN patients ON tokens.patient_id = patients.id
        WHERE tokens.id = ?
    """, (token_id,))

    result = cursor.fetchone()

    if not result:
        return {"error": "Patient not found"}

    patient_email = result[0]

    # 2️⃣ 👉 IDI MAIN LINE (EMAIL SEND)
    send_doctor_notes_to_patient(patient_email, notes)

    return {"message": "Doctor notes sent to patient email successfully"}

# ---------------- VERIFY OTP ----------------

@app.post("/verify-otp")
def verify_otp_api(data: VerifyOtp):

    if not verify_otp(data.email, data.otp):
        raise HTTPException(400, "Invalid OTP")

    # Email validation based on type
    if data.type == "doctor":
        if not data.email.endswith("@hospital.com"):
            raise HTTPException(400, "Doctors must use @hospital.com email address.")
    
    if data.type == "hospital":
        if not data.email.endswith("@hospital.com"):
            raise HTTPException(400, "Hospitals must use @hospital.com email address.")

    user = users.find_one({"email": data.email})

    if not user:
        # New user - assign role based on type
        if data.type == "hospital":
            role = "hospital"
        elif data.type == "doctor":
            role = "doctor"
        else:
            role = "user"
        user = {"email": data.email, "role": role}
        users.insert_one(user)
    else:
        # Existing user - update role if needed
        if "role" not in user:
            # No role assigned - assign based on type
            if data.type == "hospital":
                role = "hospital"
            elif data.type == "doctor":
                role = "doctor"
            else:
                role = "user"
            user["role"] = role
            users.update_one(
                {"email": data.email},
                {"$set": {"role": role}}
            )
        elif data.type == "hospital" and user["role"] != "hospital":
            # Allow upgrading to hospital role
            user["role"] = "hospital"
            users.update_one(
                {"email": data.email},
                {"$set": {"role": "hospital"}}
            )
        elif data.type == "doctor" and user["role"] != "doctor":
            # Allow upgrading to doctor role
            user["role"] = "doctor"
            users.update_one(
                {"email": data.email},
                {"$set": {"role": "doctor"}}
            )

    token = create_jwt(user["email"])

    return {
        "token": token,
        "role": user["role"]
    }

# ---------------- PROFILE ----------------

@app.get("/profile")
def get_profile(user_email: str = Depends(get_current_user)):
    user = users.find_one(
        {"email": user_email},
        {"_id": 0, "email": 1, "name": 1, "age": 1, "gender": 1}
    )
    if not user:
        raise HTTPException(404, "Profile not found")
    return user

@app.post("/profile")
def update_profile(data: ProfileModel, user_email: str = Depends(get_current_user)):
    users.update_one(
        {"email": user_email},
        {"$set": data.dict()},
        upsert=True
    )
    return {"message": "Profile updated"}

# ---------------- TOKEN LOGIC ----------------

CONDITION_SCORE = {
    "Chest Pain": 5,
    "High Fever": 4,
    "Fracture": 4,
    "Pregnancy": 3,
    "Cold": 1,
    "Routine Checkup": 0
}

SYMPTOM_KEYWORDS = {
    "unconscious": 5,
    "breath": 4,
    "bleeding": 4,
    "vomiting": 3,
    "dizziness": 2,
    "pain": 2
}

def calculate_severity(condition, symptoms):
    score = CONDITION_SCORE.get(condition, 0)
    symptoms = symptoms.lower() if symptoms else ""
    for word, value in SYMPTOM_KEYWORDS.items():
        if word in symptoms:
            score += value
    return score

def assign_priority(score):
    if score >= 7:
        return "emergency", 1
    elif score >= 4:
        return "senior", 2
    else:
        return "normal", 3

@app.post("/book-token")
def book_token(data: BookTokenRequest, user_email: str = Depends(get_current_user)):

    existing = tokens.find_one({
        "email": user_email,
        "department": data.department,
        "status": "waiting"
    })

    if existing:
        raise HTTPException(400, "Already have active token")

    severity = calculate_severity(data.condition, data.symptoms)
    priority, priority_order = assign_priority(severity)

    token_number = tokens.count_documents({
        "department": data.department,
        "status": "waiting"
    }) + 1

    # Insert token
    token_id = tokens.insert_one({
        "email": user_email,
        "department": data.department,
        "condition": data.condition,
        "symptoms": data.symptoms,
        "severity_score": severity,
        "priority": priority,
        "priority_order": priority_order,
        "token_number": token_number,
        "status": "waiting",
        "created_at": datetime.utcnow()
    }).inserted_id

    # Auto-create payment record for the token
    default_amount = 500  # Default consultation fee
    payment_id = payments.insert_one({
        "token_id": str(token_id),  # Link payment to token
        "patient_email": user_email,
        "department": data.department,
        "token_number": token_number,
        "amount": default_amount,
        "payment_method": "pending",  # Will be updated when patient pays
        "status": "pending",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }).inserted_id

    # Send email to patient
    send_token_booked_email(
        to_email=user_email,
        department=data.department,
        token_number=token_number,
        priority=priority
    )

    # Send email to hospital (find first hospital user)
    hospital_user = users.find_one({"role": "hospital"})
    if hospital_user:
        try:
            send_token_booked_email_to_hospital(
                hospital_email=hospital_user["email"],
                patient_email=user_email,
                department=data.department,
                token_number=token_number,
                priority=priority,
                condition=data.condition
            )
        except Exception as e:
            print(f"Warning: Failed to send email to hospital: {str(e)}")

    return {
        "message": "Token booked successfully",
        "department": data.department,
        "token_number": token_number,
        "priority": priority,
        "priority_assigned": priority,  # For backward compatibility
        "payment_id": str(payment_id)  # Return payment ID for frontend
    }

# ---------------- MY TOKEN ----------------
@app.get("/my-token")
def my_token(user_email: str = Depends(get_current_user)):
    token_list = list(tokens.find(
        {"email": user_email, "status": "waiting"},
        {
            "_id": 0,
            "email": 0,
            "symptoms": 0,
            "severity_score": 0,
            "priority_order": 0,
            "created_at": 0
        }
    ))

    if not token_list:
        return {"message": "No active tokens"}

    return token_list

# ---------------- DASHBOARD ----------------
@app.get("/dashboard")
def dashboard(user_email: str = Depends(get_current_user)):
    return {"message": f"Welcome {user_email}"}

# ---------------- HOSPITAL ----------------

@app.get("/hospital/queue")
def get_queue(hospital=Depends(get_current_hospital)):
    return list(tokens.find(
        {"status": "waiting"},
        {"_id": 0}
    ))

@app.post("/hospital/call-next")
def call_next(data: CallNextRequest, hospital=Depends(get_current_hospital)):
    token = tokens.find_one_and_update(
        {"department": data.department, "status": "waiting"},
        {"$set": {"status": "called", "called_at": datetime.utcnow()}},
        sort=[("priority_order", 1), ("token_number", 1)]
    )

    if not token:
        raise HTTPException(404, "No tokens")

    return {
        "token_number": token["token_number"],
        "department": token["department"]
    }

@app.post("/hospital/complete-token")
def complete_token(data: CompleteTokenRequest, hospital=Depends(get_current_hospital)):
    result = tokens.update_one(
        {
            "department": data.department,
            "token_number": data.token_number,
            "status": "called"
        },
        {"$set": {"status": "completed"}}
    )

    if result.matched_count == 0:
        raise HTTPException(404, "Token not found")

    return {"message": "Completed"}

@app.get("/hospital/stats")
def hospital_stats(hospital=Depends(get_current_hospital)):
    # Overall stats
    waiting = tokens.count_documents({"status": "waiting"})
    called = tokens.count_documents({"status": "called"})
    completed = tokens.count_documents({"status": "completed"})
    
    # Department-wise counts
    departments = tokens.distinct("department", {"status": "waiting"})
    dept_counts = {}
    for dept in departments:
        dept_counts[dept] = tokens.count_documents({
            "department": dept,
            "status": "waiting"
        })
    
    # Today's completed tokens
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    today_completed = tokens.count_documents({
        "status": "completed",
        "completed_at": {"$gte": today_start}
    })
    
    return {
        "waiting": waiting,
        "called": called,
        "completed": completed,
        "today_completed": today_completed,
        "department_counts": dept_counts
    }

@app.get("/hospital/called-tokens")
def get_called_tokens(hospital=Depends(get_current_hospital)):
    """Get all currently called tokens"""
    return list(tokens.find(
        {"status": "called"},
        {"_id": 0}
    ).sort([("called_at", -1)]))

@app.get("/hospital/completed-today")
def get_completed_today(hospital=Depends(get_current_hospital)):
    """Get all tokens completed today"""
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    return list(tokens.find(
        {
            "status": "completed",
            "completed_at": {"$gte": today_start}
        },
        {"_id": 0}
    ).sort([("completed_at", -1)]))

# ---------------- DOCTOR ----------------
@app.get("/doctor/queue")
def get_doctor_queue(
    department: str = None,
    doctor_email: str = Depends(get_current_doctor)
):
    """Get tokens for doctor's department"""
    query = {"status": "waiting"}
    if department:
        query["department"] = department
    
    token_list = list(tokens.find(
        query,
        {"_id": 0}
    ).sort([("priority_order", 1), ("token_number", 1)]))
    
    return token_list

@app.get("/doctor/my-department")
def get_doctor_department(doctor_email: str = Depends(get_current_doctor)):
    """Get doctor's assigned department"""
    doctor = users.find_one({"email": doctor_email})
    return {"department": doctor.get("department", "General")}

@app.post("/doctor/call-next")
def doctor_call_next(data: CallNextRequest, doctor_email: str = Depends(get_current_doctor)):
    """Call next token in doctor's department"""
    token = tokens.find_one_and_update(
        {"department": data.department, "status": "waiting"},
        {"$set": {"status": "called", "called_at": datetime.utcnow(), "doctor_email": doctor_email}},
        sort=[("priority_order", 1), ("token_number", 1)]
    )

    if not token:
        raise HTTPException(404, "No tokens in queue")

    return {
        "token_number": token["token_number"],
        "department": token["department"],
        "priority": token.get("priority", "normal")
    }

@app.post("/doctor/complete-token")
def doctor_complete_token(data: CompleteTokenRequest, doctor_email: str = Depends(get_current_doctor)):
    """Mark token as completed by doctor"""
    result = tokens.update_one(
        {
            "department": data.department,
            "token_number": data.token_number,
            "status": "called"
        },
        {"$set": {"status": "completed", "completed_at": datetime.utcnow(), "completed_by": doctor_email}}
    )

    if result.matched_count == 0:
        raise HTTPException(404, "Token not found")

    return {"message": "Token completed"}

@app.get("/doctor/stats")
def doctor_stats(doctor_email: str = Depends(get_current_doctor)):
    """Get doctor's statistics"""
    doctor = users.find_one({"email": doctor_email})
    department = doctor.get("department", "General")
    
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    
    return {
        "waiting": tokens.count_documents({"department": department, "status": "waiting"}),
        "called": tokens.count_documents({"department": department, "status": "called"}),
        "completed_today": tokens.count_documents({
            "department": department,
            "status": "completed",
            "completed_by": doctor_email,
            "completed_at": {"$gte": today_start}
        })
    }

@app.get("/doctor/patient-details")
def get_patient_details(
    email: str,
    doctor_email: str = Depends(get_current_doctor)
):
    """Get patient details for a token"""
    patient = users.find_one({"email": email}, {"_id": 0, "email": 1, "name": 1, "age": 1, "gender": 1})
    if not patient:
        raise HTTPException(404, "Patient not found")
    return patient


# ---------------- CONSULTATION REPORTS ----------------

@app.post("/doctor/save-report")
def save_consultation_report(
    report: ConsultationReport,
    doctor_email: str = Depends(get_current_doctor)
):
    """Save consultation report and mark token as completed."""

    # Find the token for this patient and token number
    token = tokens.find_one({
        "department": report.department,
        "token_number": report.token_number,
        "email": report.patient_email
    })

    if not token:
        raise HTTPException(404, "Token not found for this patient")

    # Save consultation report
    consultations.insert_one({
        "department": report.department,
        "token_number": report.token_number,
        "patient_email": report.patient_email,
        "doctor_email": doctor_email,
        "diagnosis": report.diagnosis,
        "prescription": report.prescription,
        "tests_advised": report.tests_advised,
        "notes": report.notes,
        "created_at": datetime.utcnow()
    })

    # Mark token as completed
    tokens.update_one(
        {
            "department": report.department,
            "token_number": report.token_number,
            "email": report.patient_email
        },
        {
            "$set": {
                "status": "completed",
                "completed_at": datetime.utcnow(),
                "completed_by": doctor_email
            }
        }
    )

    return {"message": "Consultation report saved and token completed"}


@app.get("/hospital/consultations")
def get_consultations(
    department: str | None = None,
    hospital_email: str = Depends(get_current_hospital)
):
    """Hospital can view consultation reports, optionally filtered by department."""
    query: dict = {}
    if department:
        query["department"] = department

    report_list = list(consultations.find(
        query,
        {"_id": 0}
    ).sort([("created_at", -1)]))

    return report_list


# ---------------- PAYMENTS ----------------

@app.post("/patient/create-payment")
def create_payment(
    data: CreatePaymentRequest,
    patient_email: str = Depends(get_current_user)
):
    """Create a payment record for a consultation."""
    from bson import ObjectId
    
    # Verify consultation exists and belongs to patient
    try:
        consultation = consultations.find_one({"_id": ObjectId(data.consultation_id)})
    except:
        raise HTTPException(400, "Invalid consultation ID")
    
    if not consultation:
        raise HTTPException(404, "Consultation not found")
    
    if consultation.get("patient_email") != patient_email:
        raise HTTPException(403, "This consultation does not belong to you")
    
    # Check if payment already exists
    existing = payments.find_one({"consultation_id": data.consultation_id})
    if existing:
        raise HTTPException(400, "Payment already exists for this consultation")
    
    # Create payment record
    payment_id = payments.insert_one({
        "consultation_id": data.consultation_id,
        "patient_email": patient_email,
        "amount": data.amount,
        "payment_method": data.payment_method,
        "status": "pending",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }).inserted_id
    
    return {
        "payment_id": str(payment_id),
        "message": "Payment created successfully"
    }


@app.post("/patient/complete-payment")
def complete_payment(
    payment_id: str,
    payment_method: str = "upi",
    patient_email: str = Depends(get_current_user)
):
    """Mark payment as paid (simulating payment gateway success)."""
    from bson import ObjectId
    
    try:
        payment = payments.find_one({"_id": ObjectId(payment_id)})
    except:
        raise HTTPException(400, "Invalid payment ID")
    
    if not payment:
        raise HTTPException(404, "Payment not found")
    
    if payment.get("patient_email") != patient_email:
        raise HTTPException(403, "This payment does not belong to you")
    
    if payment.get("status") == "paid":
        raise HTTPException(400, "Payment already completed")
    
    # Update payment status
    payments.update_one(
        {"_id": ObjectId(payment_id)},
        {
            "$set": {
                "status": "paid",
                "payment_method": payment_method,
                "paid_at": datetime.utcnow(),
                "updated_at": datetime.utcnow()
            }
        }
    )
    
    return {"message": "Payment completed successfully"}


@app.post("/hospital/confirm-payment")
def hospital_confirm_payment(
    payment_id: str,
    hospital_email: str = Depends(get_current_hospital)
):
    """Hospital can confirm/verify a payment manually."""
    from bson import ObjectId
    
    try:
        payment = payments.find_one({"_id": ObjectId(payment_id)})
    except:
        raise HTTPException(400, "Invalid payment ID")
    
    if not payment:
        raise HTTPException(404, "Payment not found")
    
    if payment.get("status") == "paid":
        raise HTTPException(400, "Payment already confirmed")
    
    # Update payment status to paid
    payments.update_one(
        {"_id": ObjectId(payment_id)},
        {
            "$set": {
                "status": "paid",
                "confirmed_by": hospital_email,
                "paid_at": datetime.utcnow(),
                "updated_at": datetime.utcnow()
            }
        }
    )
    
    return {"message": "Payment confirmed successfully"}


@app.get("/patient/payments")
def get_patient_payments(patient_email: str = Depends(get_current_user)):
    """Get all payments for the logged-in patient."""
    from bson import ObjectId
    
    payment_list = list(payments.find(
        {"patient_email": patient_email},
        {"_id": 1, "consultation_id": 1, "amount": 1, "payment_method": 1, "status": 1, "created_at": 1, "paid_at": 1}
    ).sort([("created_at", -1)]))
    
    # Convert ObjectId to string
    for payment in payment_list:
        payment["_id"] = str(payment["_id"])
        payment["consultation_id"] = str(payment["consultation_id"])
    
    return payment_list


@app.get("/patient/payment/{payment_id}")
def get_payment_details(
    payment_id: str,
    patient_email: str = Depends(get_current_user)
):
    """Get details of a specific payment."""
    from bson import ObjectId
    
    try:
        payment = payments.find_one({"_id": ObjectId(payment_id)})
    except:
        raise HTTPException(400, "Invalid payment ID")
    
    if not payment:
        raise HTTPException(404, "Payment not found")
    
    if payment.get("patient_email") != patient_email:
        raise HTTPException(403, "Access denied")
    
    payment["_id"] = str(payment["_id"])
    payment["consultation_id"] = str(payment["consultation_id"])
    
    return payment
class PaymentModel(BaseModel):
    payment_id: str
    amount: float
    payment_method: str

@app.post("/payment-success")
def payment_success(data: PaymentModel, user_email=Depends(get_current_user)):

    # 1. Save payment
    payments.insert_one({
        "email": user_email,
        "amount": data.amount,
        "status": "success",
        "created_at": datetime.utcnow()
    })

    # 2. Create token
    count = tokens.count_documents({"status": "waiting"})
    token_number = count + 1

    tokens.insert_one({
        "email": user_email,
        "token_number": token_number,
        "status": "waiting",
        "created_at": datetime.utcnow()
    })

    return {
        "message": "Token booked successfully",
        "token_number": token_number
    }


@app.get("/hospital/payments")
def get_hospital_payments(
    department: str | None = None,
    status: str | None = None,
    hospital_email: str = Depends(get_current_hospital)
):
    """Hospital can view all payments (both token-based and consultation-based), optionally filtered by department and status."""
    from bson import ObjectId
    
    # Build payment query
    payment_query = {}
    if status:
        payment_query["status"] = status
    
    # Get all payments (both token-based and consultation-based)
    payment_list = list(payments.find(payment_query).sort([("created_at", -1)]))
    
    # Filter and enrich payment data
    result = []
    for payment in payment_list:
        payment["_id"] = str(payment["_id"])
        
        # Handle consultation-based payments
        if payment.get("consultation_id"):
            consultation = consultations.find_one({"_id": ObjectId(payment["consultation_id"])})
            if consultation:
                # Filter by department if specified
                if department and consultation.get("department") != department:
                    continue
                payment["department"] = consultation.get("department")
                payment["token_number"] = consultation.get("token_number")
                payment["doctor_email"] = consultation.get("doctor_email")
            else:
                continue  # Skip if consultation not found
        
        # Handle token-based payments
        elif payment.get("token_id"):
            try:
                token = tokens.find_one({"_id": ObjectId(payment["token_id"])})
                if token:
                    # Filter by department if specified
                    if department and token.get("department") != department:
                        continue
                    payment["department"] = token.get("department")
                    payment["token_number"] = token.get("token_number")
                    payment["condition"] = token.get("condition")
                    payment["doctor_email"] = None  # No doctor assigned yet
                else:
                    continue  # Skip if token not found
            except:
                continue  # Skip if invalid token_id
        
        # Get patient name from users collection
        patient = users.find_one({"email": payment.get("patient_email")}, {"name": 1})
        if patient:
            payment["patient_name"] = patient.get("name", "N/A")
        else:
            payment["patient_name"] = "N/A"
        
        result.append(payment)
    
    return result


@app.get("/patient/tokens-for-payment")
def get_tokens_for_payment(patient_email: str = Depends(get_current_user)):
    """Get tokens that need payment (tokens with pending payments)."""
    # Get all pending payments linked to tokens for this patient
    token_payments = list(payments.find({
        "patient_email": patient_email,
        "status": "pending",
        "token_id": {"$exists": True}  # Only token-based payments
    }).sort([("created_at", -1)]))
    
    # Convert ObjectId and add token details
    result = []
    for payment in token_payments:
        payment["_id"] = str(payment["_id"])
        payment["payment_id"] = str(payment["_id"])
        
        # Get token details if token_id exists
        if payment.get("token_id"):
            from bson import ObjectId
            try:
                token = tokens.find_one({"_id": ObjectId(payment["token_id"])})
                if token:
                    payment["token_number"] = token.get("token_number")
                    payment["department"] = token.get("department")
                    payment["condition"] = token.get("condition")
                    payment["status"] = token.get("status")
            except:
                pass
        
        result.append(payment)
    
    return result


@app.get("/patient/consultations-for-payment")
def get_consultations_for_payment(patient_email: str = Depends(get_current_user)):
    """Get consultations that need payment (completed consultations without payment)."""
    from bson import ObjectId
    
    # Get all consultations for patient
    patient_consultations = list(consultations.find(
        {"patient_email": patient_email},
        {"_id": 1, "department": 1, "token_number": 1, "created_at": 1, "diagnosis": 1}
    ).sort([("created_at", -1)]))
    
    # Get all payments for patient
    patient_payments = list(payments.find(
        {"patient_email": patient_email},
        {"consultation_id": 1}
    ))
    paid_consultation_ids = [p["consultation_id"] for p in patient_payments]
    
    # Filter consultations without payment
    unpaid_consultations = []
    for cons in patient_consultations:
        cons_id = str(cons["_id"])
        if cons_id not in paid_consultation_ids:
            cons["_id"] = cons_id
            unpaid_consultations.append(cons)
    
    return unpaid_consultations
