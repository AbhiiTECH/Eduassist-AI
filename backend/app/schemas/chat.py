from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class SourceCitation(BaseModel):
    document: str
    docTitle: Optional[str] = None
    page: int
    category: Optional[str] = "Official Doc"
    matchScore: Optional[str] = "Verified"

    def __init__(self, **data):
        if "document" in data and "docTitle" not in data:
            data["docTitle"] = data["document"]
        elif "docTitle" in data and "document" not in data:
            data["document"] = data["docTitle"]
        super().__init__(**data)

class ChatQueryRequest(BaseModel):
    session_id: Optional[str] = None
    query: str

class ChatQueryResponse(BaseModel):
    session_id: str
    message_id: str
    answer: str
    sources: List[SourceCitation] = []
    is_fallback: bool = False
    timestamp: str

class ChatSessionCreate(BaseModel):
    title: Optional[str] = "New Conversation"

class ChatMessageResponse(BaseModel):
    id: str
    sender: str
    content: str
    sources: List[SourceCitation] = []
    is_fallback: bool = False
    timestamp: str

    class Config:
        from_attributes = True

class ChatSessionResponse(BaseModel):
    id: str
    title: str
    lastMessage: Optional[str] = None
    updatedAt: Optional[str] = None
    group: Optional[str] = "Today"
    messagesCount: int = 0
    messages: List[ChatMessageResponse] = []

    class Config:
        from_attributes = True
