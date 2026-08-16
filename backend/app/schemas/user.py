from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional
from datetime import datetime

class UserRegister(BaseModel):
    name: str = Field(..., min_length=2, description="Student's full name")
    email: EmailStr = Field(..., description="Student's official email address")
    password: str = Field(..., min_length=6, description="Account password (min 6 characters)")
    student_id: Optional[str] = Field(None, description="Student registration ID")
    department: Optional[str] = Field("Computer Science & Engineering", description="Academic department")
    semester: Optional[str] = Field("6th Semester", description="Current semester")

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: str) -> str:
        return v.lower().strip()

    @field_validator("password")
    @classmethod
    def validate_password_length(cls, v: str) -> str:
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters long.")
        return v

class UserLogin(BaseModel):
    email: EmailStr
    password: str

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: str) -> str:
        return v.lower().strip()

class UserProfile(BaseModel):
    id: str
    name: str = "Student"
    fullName: str = "Student"
    email: EmailStr
    student_id: Optional[str] = None
    studentId: Optional[str] = None
    department: Optional[str] = None
    semester: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserProfile

class UserUpdate(BaseModel):
    name: Optional[str] = None
    fullName: Optional[str] = None
    email: Optional[EmailStr] = None
    student_id: Optional[str] = None
    studentId: Optional[str] = None
    department: Optional[str] = None
    semester: Optional[str] = None
