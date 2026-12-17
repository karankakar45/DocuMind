# =========================================================
# DOCUMIND BACKEND - PYDANTIC SCHEMAS
# =========================================================

from pydantic import BaseModel, EmailStr
from typing import Optional

class LoginRequest(BaseModel):
    sis_id: str
    password: str

class LoginResponse(BaseModel):
    token: str
    sis_id: str
    full_name: str
    role: str
    email: Optional[str] = None

class ForgotPasswordRequest(BaseModel):
    sis_id_or_email: str

class GoogleLoginRequest(BaseModel):
    credential: str

class UserCreate(BaseModel):
    sis_id: str
    email: str
    full_name: str
    password: str
    role: str # SUPERADMIN, ADMIN, HOD, FACULTY, STUDENT
    department_id: Optional[int] = None
    class_id: Optional[int] = None
    class_name: Optional[str] = None

class QueryRequest(BaseModel):
    question: str
    document_id: Optional[int] = None
    role: Optional[str] = "STUDENT"
    sis_id: Optional[str] = None

class AssignAccessRequest(BaseModel):
    user_id: int
    department_id: int
    class_id: Optional[int] = None
    access_level: Optional[str] = "ALL"

class VerifyOtpRequest(BaseModel):
    sis_id_or_email: str
    otp: str

class ResetPasswordRequest(BaseModel):
    sis_id_or_email: str
    otp: str
    new_password: str

