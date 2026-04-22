from fastapi import Header, HTTPException, Depends
from jose import jwt, JWTError
from database import users

SECRET_KEY = "secret123"
ALGORITHM = "HS256"

def get_current_user(token: str = Header(...)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload.get("sub")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

def get_current_hospital(user_email: str = Depends(get_current_user)):
    user = users.find_one({"email": user_email})
    if not user or user.get("role") != "hospital":
        raise HTTPException(status_code=403, detail="Hospital access required")
    return user_email

def get_current_doctor(user_email: str = Depends(get_current_user)):
    user = users.find_one({"email": user_email})
    if not user or user.get("role") != "doctor":
        raise HTTPException(status_code=403, detail="Doctor access required")
    return user_email