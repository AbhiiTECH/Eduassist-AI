from typing import List, Optional
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.schemas.notice import NoticeCreate, NoticeResponse
from app.services.notice_service import NoticeService
from app.services.auth_service import get_current_user
from app.models.user import User

router = APIRouter(prefix="/notices", tags=["Academic Notices"])

@router.get("", response_model=List[NoticeResponse], status_code=status.HTTP_200_OK)
def list_notices(
    category: Optional[str] = "All",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Protected Route: Fetch official campus notices and announcements.
    """
    return NoticeService.list_notices(db, category=category or "All")

@router.get("/{id}", response_model=NoticeResponse, status_code=status.HTTP_200_OK)
def get_notice_by_id(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Protected Route: Get details of a specific campus notice by ID.
    Returns 404 Not Found if notice does not exist.
    """
    return NoticeService.get_notice_by_id(db, notice_id=id)

@router.post("", response_model=NoticeResponse, status_code=status.HTTP_201_CREATED)
def create_notice(
    notice_data: NoticeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Admin Route: Post a new campus notice.
    """
    return NoticeService.create_notice(db, notice_data, current_user)
