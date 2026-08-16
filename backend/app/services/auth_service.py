from sqlalchemy.orm import Session
from fastapi import HTTPException, status, Depends
from fastapi.security import OAuth2PasswordBearer
from app.models.user import User
from app.schemas.user import UserRegister, UserLogin, Token, UserProfile
from app.core.security import get_password_hash, verify_password, create_access_token, decode_access_token
from app.database.database import get_db

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

class AuthService:
    @staticmethod
    def register_user(db: Session, user_data: UserRegister) -> Token:
        # 1. Normalize Email
        normalized_email = user_data.email.lower().strip()

        # 2. Check Password Length
        if len(user_data.password) < 6:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password must be at least 6 characters long."
            )

        # 3. Check for Duplicate Email
        existing_user = db.query(User).filter(User.email == normalized_email).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="An account with this email address already exists."
            )

        # 4. Hash Password & Create User
        hashed_password = get_password_hash(user_data.password)
        new_user = User(
            name=user_data.name,
            email=normalized_email,
            password_hash=hashed_password,
            student_id=user_data.student_id,
            department=user_data.department or "Computer Science & Engineering",
            semester=user_data.semester or "6th Semester",
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        # 5. Issue JWT Access Token
        access_token = create_access_token(subject=new_user.id, email=new_user.email)
        
        user_profile = UserProfile(
            id=new_user.id,
            name=new_user.name,
            fullName=new_user.name,
            email=new_user.email,
            student_id=new_user.student_id,
            studentId=new_user.student_id,
            department=new_user.department,
            semester=new_user.semester,
            created_at=new_user.created_at,
        )

        return Token(access_token=access_token, token_type="bearer", user=user_profile)

    @staticmethod
    def authenticate_user(db: Session, credentials: UserLogin) -> Token:
        normalized_email = credentials.email.lower().strip()

        # 1. Fetch User by Email
        user = db.query(User).filter(User.email == normalized_email).first()

        # 2. Verify Bcrypt Password Hash
        if not user or not verify_password(credentials.password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password credentials.",
                headers={"WWW-Authenticate": "Bearer"},
            )

        # 3. Issue JWT Access Token
        access_token = create_access_token(subject=user.id, email=user.email)

        user_profile = UserProfile(
            id=user.id,
            name=user.name,
            fullName=user.name,
            email=user.email,
            student_id=user.student_id,
            studentId=user.student_id,
            department=user.department,
            semester=user.semester,
            created_at=user.created_at,
        )

        return Token(access_token=access_token, token_type="bearer", user=user_profile)

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    """Protected Route Dependency: Validates Bearer JWT Token."""
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials or token has expired.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_id = payload["sub"]
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Authenticated user account no longer exists."
        )
    return user
