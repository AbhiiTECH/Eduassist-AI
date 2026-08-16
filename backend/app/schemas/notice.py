from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class NoticeCreate(BaseModel):
    title: str
    description: str
    full_content: Optional[str] = None
    category: str = "General"
    is_important: bool = False
    issued_by: Optional[str] = "Academic Office"

class NoticeResponse(BaseModel):
    id: str
    title: str
    description: str
    fullContent: Optional[str] = None
    category: str
    date: str
    isImportant: bool
    issuedBy: str

    class Config:
        from_attributes = True
