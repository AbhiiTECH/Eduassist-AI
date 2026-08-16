import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.core.config import settings
from app.database.database import engine, Base, SessionLocal
from app.middleware.cors import setup_cors
from app.routers.router import api_router

# Import all models so Base.metadata knows about them
import app.models  # noqa

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Create database tables if not existing
    Base.metadata.create_all(bind=engine)
    print("[EduAssist Backend] Database tables verified and initialized successfully.")

    # Seed initial mock user and notices if database is fresh
    db = SessionLocal()
    try:
        from app.models.user import User
        from app.models.notice import Notice
        from app.core.security import get_password_hash

        if not db.query(User).filter(User.email == "abhinav.sharma@university.edu").first():
            demo_user = User(
                name="Abhinav Sharma",
                email="abhinav.sharma@university.edu",
                password_hash=get_password_hash("password123"),
                student_id="21BCE0482",
                department="Computer Science & Engineering",
                semester="6th Semester",
            )
            db.add(demo_user)
            db.commit()
            print("[EduAssist Backend] Seeded default student user: abhinav.sharma@university.edu")

        if db.query(Notice).count() == 0:
            n1 = Notice(
                title="Mid-Semester Examination Schedule Announced (Autumn 2025)",
                category="Examination",
                description="The official timetable for Mid-Semester examinations has been published. Exams commence on September 15th, 2026.",
                is_important=True
            )
            n2 = Notice(
                title="Applications Open for Institutional Merit Scholarship 2025-26",
                category="Scholarships",
                description="Eligible candidates with CGPA >= 8.5 should upload official transcripts and income certificate before August 31st.",
                is_important=True
            )
            db.add_all([n1, n2])
            db.commit()
            print("[EduAssist Backend] Seeded campus notices.")

    except Exception as e:
        print(f"[EduAssist Backend] Seed error: {e}")
    finally:
        db.close()

    yield
    print("[EduAssist Backend] Shutting down.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Production-grade RAG & Auth backend API for EduAssist AI (IBM Generative AI Internship Project).",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan
)

# Setup CORS
setup_cors(app)

# Register Routers under both /api and /api/v1 prefixes for full URL compatibility
app.include_router(api_router, prefix="/api")
app.include_router(api_router, prefix="/api/v1")

@app.get("/", tags=["Health Check"])
def root():
    return {
        "status": "online",
        "app": settings.PROJECT_NAME,
        "docs": "/docs",
        "health": "/health"
    }

@app.get("/health", tags=["Health Check"])
def health_check():
    return {
        "status": "healthy",
        "auth": "JWT Active (HS256)",
        "security": "Bcrypt Password Hashing",
        "database": f"SQLAlchemy Active ({engine.name.upper()})"
    }
