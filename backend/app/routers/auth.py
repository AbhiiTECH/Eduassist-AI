from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.schemas.user import UserRegister, UserLogin, Token, UserProfile
from app.services.auth_service import AuthService, get_current_user
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Authentication & JWT"])

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(user_data: UserRegister, db: Session = Depends(get_db)):
    """
    Register a new student account.
    - Validates email format and password length (>= 6 chars).
    - Checks for duplicate email (returns 400 Bad Request if duplicate).
    - Hashes password using bcrypt.
    - Returns signed JWT Access Token and User Profile.
    """
    return AuthService.register_user(db, user_data)

@router.post("/login", response_model=Token, status_code=status.HTTP_200_OK)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    """
    Authenticate student credentials.
    - Verifies bcrypt password hash against database.
    - Returns 401 Unauthorized for invalid credentials.
    - Returns signed JWT Access Token upon clean verification.
    """
    return AuthService.authenticate_user(db, credentials)

@router.get("/me", response_model=UserProfile, status_code=status.HTTP_200_OK)
def get_me(current_user: User = Depends(get_current_user)):
    """
    Protected Route: Get current authenticated student profile.
    - Inspects 'Authorization: Bearer <token>' header.
    - Verifies JWT signature and expiration time.
    """
    return UserProfile(
        id=current_user.id,
        name=current_user.name,
        fullName=current_user.name,
        email=current_user.email,
        student_id=current_user.student_id,
        studentId=current_user.student_id,
        department=current_user.department,
        semester=current_user.semester,
        created_at=current_user.created_at
    )
