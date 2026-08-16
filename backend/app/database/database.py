from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings

def get_engine():
    """Attempts PostgreSQL engine initialization, with SQLite fallback."""
    db_url = settings.DATABASE_URL
    try:
        engine = create_engine(db_url, pool_pre_ping=True)
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        print(f"[Database] Connected to PostgreSQL at {settings.POSTGRES_HOST}:{settings.POSTGRES_PORT}/{settings.POSTGRES_DB}")
        return engine
    except Exception as e:
        print(f"[Database] Could not connect to PostgreSQL ({e}). Falling back to SQLite database...")
        fallback_url = "sqlite:///./eduassist.db"
        return create_engine(fallback_url, connect_args={"check_same_thread": False}, echo=False)

engine = get_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    """Transactional session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
