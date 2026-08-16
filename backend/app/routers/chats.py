from typing import List, Optional
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.schemas.chat import (
    ChatQueryRequest,
    ChatQueryResponse,
    ChatSessionResponse,
    ChatSessionCreate,
    ChatMessageResponse
)
from app.services.chat_service import ChatService
from app.services.auth_service import get_current_user
from app.models.user import User

router = APIRouter(prefix="/chats", tags=["Chats & Messages"])

@router.post("", response_model=ChatSessionResponse, status_code=status.HTTP_201_CREATED)
def create_chat(
    payload: Optional[ChatSessionCreate] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Protected Route: Create a new chat session for the authenticated student.
    """
    title = payload.title if payload and payload.title else "New Conversation"
    return ChatService.create_session(db, current_user, title)

@router.get("", response_model=List[ChatSessionResponse], status_code=status.HTTP_200_OK)
def list_chats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Protected Route: List all chats belonging to the authenticated student.
    Grouped by Today, Yesterday, Previous 7 days, or Older.
    """
    return ChatService.get_user_sessions(db, current_user)

@router.get("/{id}", response_model=ChatSessionResponse, status_code=status.HTTP_200_OK)
def get_chat_by_id(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Protected Route: Get a specific chat by ID with ownership verification.
    """
    return ChatService.get_session_by_id(db, current_user, id)

@router.put("/{id}", response_model=ChatSessionResponse, status_code=status.HTTP_200_OK)
def rename_chat(
    id: str,
    payload: ChatSessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Protected Route: Rename a chat conversation session.
    """
    return ChatService.rename_session(db, current_user, id, payload.title or "Conversation")

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_chat(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Protected Route: Delete a specific chat by ID with ownership verification.
    """
    ChatService.delete_session(db, current_user, id)
    return None

@router.get("/{id}/messages", response_model=List[ChatMessageResponse], status_code=status.HTTP_200_OK)
def get_chat_messages(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Protected Route: Get all messages for a specific chat with ownership verification.
    """
    return ChatService.get_chat_messages(db, current_user, id)
