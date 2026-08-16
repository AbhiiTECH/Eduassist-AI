from typing import List
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.notice import Notice
from app.models.user import User
from app.schemas.notice import NoticeCreate, NoticeResponse

class NoticeService:
    @staticmethod
    def list_notices(db: Session, category: str = "All") -> List[NoticeResponse]:
        query = db.query(Notice)
        if category and category != "All":
            if category == "Important":
                query = query.filter(Notice.is_important == True)
            else:
                query = query.filter(Notice.category.ilike(category))

        notices = query.order_by(Notice.published_at.desc()).all()
        return [
            NoticeResponse(
                id=n.id,
                title=n.title,
                description=n.description,
                fullContent=n.description,
                category=n.category,
                date=n.published_at.strftime("%b %d, %Y") if n.published_at else "Aug 2026",
                isImportant=n.is_important,
                issuedBy="Academic Office"
            )
            for n in notices
        ]

    @staticmethod
    def get_notice_by_id(db: Session, notice_id: str) -> NoticeResponse:
        n = db.query(Notice).filter(Notice.id == notice_id).first()
        if not n:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Notice with ID '{notice_id}' not found."
            )
        return NoticeResponse(
            id=n.id,
            title=n.title,
            description=n.description,
            fullContent=n.description,
            category=n.category,
            date=n.published_at.strftime("%b %d, %Y") if n.published_at else "Aug 2026",
            isImportant=n.is_important,
            issuedBy="Academic Office"
        )

    @staticmethod
    def create_notice(db: Session, notice_data: NoticeCreate, user: User) -> NoticeResponse:
        n = Notice(
            title=notice_data.title,
            category=notice_data.category,
            description=notice_data.description,
            is_important=notice_data.is_important
        )
        db.add(n)
        db.commit()
        db.refresh(n)

        return NoticeResponse(
            id=n.id,
            title=n.title,
            description=n.description,
            fullContent=n.description,
            category=n.category,
            date="Just now",
            isImportant=n.is_important,
            issuedBy=notice_data.issued_by or "Academic Office"
        )
