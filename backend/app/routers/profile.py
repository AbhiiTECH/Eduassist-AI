from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.schemas.user import UserProfile, UserUpdate
from app.services.user_service import UserService
from app.services.auth_service import get_current_user
from app.models.user import User

router = APIRouter(prefix="/profile", tags=["Profile"])

@router.get("", response_model=UserProfile, status_code=status.HTTP_200_OK)
def get_profile(current_user: User = Depends(get_current_user)):
    """
    Protected Route: Get authenticated student profile.
    """
    return UserService.get_profile(current_user)

@router.put("", response_model=UserProfile, status_code=status.HTTP_200_OK)
def update_profile(
    update_data: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Protected Route: Update authenticated student profile.
    """
    return UserService.update_profile(db, current_user, update_data)
