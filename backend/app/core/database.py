from contextlib import contextmanager
from typing import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker, Session
from app.core.config import settings
from app.core.logging import logger

# Modern SQLAlchemy 2.0 Base Class
class Base(DeclarativeBase):
    pass

# Engine setup with connection pooling
engine = create_engine(
    settings.database_url,
    pool_size=20,
    max_overflow=10,
    pool_pre_ping=True, # Proactively check connections
)

# Session local factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@contextmanager
def get_db() -> Generator[Session, None, None]:
    """Context manager for Database Sessions to ensure proper closing and committing."""
    db = SessionLocal()
    try:
        yield db
        db.commit()
    except Exception as e:
        db.rollback()
        logger.error("db_session_error", error=str(e))
        raise
    finally:
        db.close()
