from pydantic import BaseModel
from typing import List, Optional
from app.schemas.user import UserProfile
from app.schemas.chat import ChatSessionResponse
from app.schemas.document import DocumentResponse
from app.schemas.notice import NoticeResponse

class DashboardResponse(BaseModel):
    user: UserProfile
    total_chats: int
    total_documents: int
    total_notices: int
    recent_chats: List[ChatSessionResponse] = []
    recent_documents: List[DocumentResponse] = []
    latest_notices: List[NoticeResponse] = []
