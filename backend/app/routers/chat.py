from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.schemas.chat import (
    ChatQueryRequest,
    ChatQueryResponse,
    ChatSessionResponse,
    ChatSessionCreate
)
from app.services.chat_service import ChatService
from app.services.auth_service import get_current_user
from app.models.user import User

router = APIRouter(prefix="/chat", tags=["AI Chat & RAG Engine"])

@router.get("/sessions", response_model=List[ChatSessionResponse])
def list_sessions(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return ChatService.get_user_sessions(db, current_user)

@router.post("/sessions", response_model=ChatSessionResponse, status_code=status.HTTP_201_CREATED)
def create_session(
    payload: ChatSessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return ChatService.create_session(db, current_user, payload.title or "New Conversation")

@router.post("/query", response_model=ChatQueryResponse)
def execute_query(
    request: ChatQueryRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return ChatService.execute_rag_query(db, current_user, request)

@router.delete("/sessions/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_session(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    ChatService.delete_session(db, current_user, session_id)
    return None
