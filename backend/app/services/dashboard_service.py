from sqlalchemy.orm import Session
from app.models.user import User
from app.models.chat import Chat
from app.models.document import Document
from app.models.notice import Notice
from app.schemas.dashboard import DashboardResponse
from app.schemas.user import UserProfile
from app.services.chat_service import ChatService
from app.services.document_service import DocumentService
from app.services.notice_service import NoticeService

class DashboardService:
    @staticmethod
    def get_student_dashboard(db: Session, user: User) -> DashboardResponse:
        total_chats = db.query(Chat).filter(Chat.user_id == user.id).count()
        total_documents = db.query(Document).count()
        total_notices = db.query(Notice).count()

        recent_chats = ChatService.get_user_sessions(db, user)[:3]
        recent_documents = DocumentService.list_documents(db, category="All")[:4]
        latest_notices = NoticeService.list_notices(db, category="All")[:3]

        user_profile = UserProfile(
            id=user.id,
            name=user.name,
            fullName=user.name,
            email=user.email,
            student_id=user.student_id,
            studentId=user.student_id,
            department=user.department,
            semester=user.semester,
            created_at=user.created_at
        )

        return DashboardResponse(
            user=user_profile,
            total_chats=total_chats,
            total_documents=total_documents,
            total_notices=total_notices,
            recent_chats=recent_chats,
            recent_documents=recent_documents,
            latest_notices=latest_notices
        )
