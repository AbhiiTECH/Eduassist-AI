from fastapi import APIRouter
from app.routers import auth, dashboard, profile, documents, notices, chats, chat, users

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(dashboard.router)
api_router.include_router(profile.router)
api_router.include_router(documents.router)
api_router.include_router(notices.router)
api_router.include_router(chats.router)
api_router.include_router(chat.router)
api_router.include_router(users.router)
