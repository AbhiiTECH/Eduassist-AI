from typing import List
from datetime import datetime, timezone, timedelta
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.chat import Chat, Message
from app.models.user import User
from app.schemas.chat import (
    ChatQueryRequest,
    ChatQueryResponse,
    ChatSessionResponse,
    ChatMessageResponse,
    SourceCitation
)
from app.rag.rag_service import RAGService
from app.services.query_router import query_router_instance

rag_service_instance = RAGService()

def get_date_group(updated_at: datetime) -> str:
    """Groups conversation timestamp into Today, Yesterday, Previous 7 days, or Older."""
    if not updated_at:
        return "Today"

    now = datetime.now(timezone.utc)
    if updated_at.tzinfo is None:
        updated_at = updated_at.replace(tzinfo=timezone.utc)

    delta = now - updated_at
    days = delta.days

    if days == 0 and updated_at.date() == now.date():
        return "Today"
    elif days == 1 or (days == 0 and updated_at.date() != now.date()):
        return "Yesterday"
    elif days <= 7:
        return "Previous 7 days"
    else:
        return "Older"

class ChatService:
    @staticmethod
    def get_user_sessions(db: Session, user: User) -> List[ChatSessionResponse]:
        """Lists chats owned by the authenticated student grouped by date."""
        chats = (
            db.query(Chat)
            .filter(Chat.user_id == user.id)
            .order_by(Chat.updated_at.desc())
            .all()
        )
        results = []
        for c in chats:
            msgs = (
                db.query(Message)
                .filter(Message.chat_id == c.id)
                .order_by(Message.created_at.asc())
                .all()
            )
            last_msg = msgs[-1].content if msgs else "No messages yet"
            msg_responses = [
                ChatMessageResponse(
                    id=m.id,
                    sender=m.role,
                    content=m.content,
                    sources=[],
                    is_fallback=False,
                    timestamp=m.created_at.strftime("%I:%M %p") if m.created_at else "10:00 AM",
                )
                for m in msgs
            ]
            group_label = get_date_group(c.updated_at)
            results.append(
                ChatSessionResponse(
                    id=c.id,
                    title=c.title,
                    lastMessage=last_msg[:60] + ("..." if len(last_msg) > 60 else ""),
                    updatedAt=c.updated_at.strftime("%b %d, %Y") if c.updated_at else "Today",
                    group=group_label,
                    messagesCount=len(msgs),
                    messages=msg_responses
                )
            )
        return results

    @staticmethod
    def get_session_by_id(db: Session, user: User, chat_id: str) -> ChatSessionResponse:
        """Fetches specific chat session with ownership verification."""
        chat = db.query(Chat).filter(Chat.id == chat_id).first()
        if not chat:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Chat session with ID '{chat_id}' not found."
            )
        if chat.user_id != user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. You do not own this chat session."
            )

        msgs = db.query(Message).filter(Message.chat_id == chat.id).order_by(Message.created_at.asc()).all()
        last_msg = msgs[-1].content if msgs else "No messages yet"

        msg_responses = [
            ChatMessageResponse(
                id=m.id,
                sender=m.role,
                content=m.content,
                sources=[],
                is_fallback=False,
                timestamp=m.created_at.strftime("%I:%M %p") if m.created_at else "10:00 AM"
            )
            for m in msgs
        ]

        group_label = get_date_group(chat.updated_at)

        return ChatSessionResponse(
            id=chat.id,
            title=chat.title,
            lastMessage=last_msg[:60] + ("..." if len(last_msg) > 60 else ""),
            updatedAt=chat.updated_at.strftime("%b %d, %Y") if chat.updated_at else "Today",
            group=group_label,
            messagesCount=len(msgs),
            messages=msg_responses
        )

    @staticmethod
    def rename_session(db: Session, user: User, chat_id: str, new_title: str) -> ChatSessionResponse:
        """Renames a chat session with ownership verification."""
        chat = db.query(Chat).filter(Chat.id == chat_id).first()
        if not chat:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Chat session with ID '{chat_id}' not found."
            )
        if chat.user_id != user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. You do not own this chat session."
            )

        chat.title = new_title.strip()
        db.commit()
        db.refresh(chat)

        return ChatService.get_session_by_id(db, user, chat_id)

    @staticmethod
    def get_chat_messages(db: Session, user: User, chat_id: str) -> List[ChatMessageResponse]:
        """Fetches messages for a specific chat with ownership verification."""
        chat = db.query(Chat).filter(Chat.id == chat_id).first()
        if not chat:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Chat session with ID '{chat_id}' not found."
            )
        if chat.user_id != user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. You do not own this chat session."
            )

        msgs = db.query(Message).filter(Message.chat_id == chat.id).order_by(Message.created_at.asc()).all()
        return [
            ChatMessageResponse(
                id=m.id,
                sender=m.role,
                content=m.content,
                sources=[],
                is_fallback=False,
                timestamp=m.created_at.strftime("%I:%M %p") if m.created_at else "10:00 AM"
            )
            for m in msgs
        ]

    @staticmethod
    def create_session(db: Session, user: User, title: str = "New Conversation") -> ChatSessionResponse:
        chat = Chat(user_id=user.id, title=title)
        db.add(chat)
        db.commit()
        db.refresh(chat)

        welcome_msg = Message(
            chat_id=chat.id,
            role="assistant",
            content="Welcome to EduAssist AI! How can I help you today with official university guidelines?"
        )
        db.add(welcome_msg)
        db.commit()

        return ChatSessionResponse(
            id=chat.id,
            title=chat.title,
            lastMessage="Conversation started",
            updatedAt="Just now",
            group="Today",
            messagesCount=1,
            messages=[
                ChatMessageResponse(
                    id=welcome_msg.id,
                    sender=welcome_msg.role,
                    content=welcome_msg.content,
                    sources=[],
                    is_fallback=False,
                    timestamp="Just now"
                )
            ]
        )

    @staticmethod
    def execute_rag_query(db: Session, user: User, request: ChatQueryRequest) -> ChatQueryResponse:
        chat_id = request.session_id
        if not chat_id:
            new_chat = Chat(user_id=user.id, title=request.query[:45])
            db.add(new_chat)
            db.commit()
            db.refresh(new_chat)
            chat_id = new_chat.id
        else:
            chat = db.query(Chat).filter(Chat.id == chat_id).first()
            if not chat:
                raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Chat conversation not found.")
            if chat.user_id != user.id:
                raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied. You do not own this chat session.")

            if chat.title == "New Conversation":
                chat.title = request.query[:45] + ("..." if len(request.query) > 45 else "")
                db.commit()

        user_msg = Message(
            chat_id=chat_id,
            role="user",
            content=request.query
        )
        db.add(user_msg)
        db.commit()

        router_output = query_router_instance.process_query(request.query)

        ai_msg = Message(
            chat_id=chat_id,
            role="assistant",
            content=router_output["answer"]
        )
        db.add(ai_msg)
        db.commit()
        db.refresh(ai_msg)

        sources_objs = [SourceCitation(**src) for src in router_output.get("sources", [])]

        return ChatQueryResponse(
            session_id=chat_id,
            message_id=ai_msg.id,
            answer=router_output["answer"],
            sources=sources_objs,
            is_fallback=router_output.get("is_fallback", False),
            timestamp=datetime.now().strftime("%I:%M %p")
        )

    @staticmethod
    def delete_session(db: Session, user: User, session_id: str):
        chat = db.query(Chat).filter(Chat.id == session_id).first()
        if not chat:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Chat conversation not found.")
        if chat.user_id != user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied. You do not own this chat session.")

        db.delete(chat)
        db.commit()
