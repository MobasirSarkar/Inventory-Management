import uuid
from datetime import datetime, timezone
from typing import Type, TypeVar, Generic, List, Optional
from sqlalchemy import select
from sqlalchemy.orm import Session

ModelT = TypeVar("ModelT")

class BaseRepository(Generic[ModelT]):
    """Generic base repository encapsulating common database operations."""
    
    def __init__(self, model: Type[ModelT], session: Session):
        self.model = model
        self.session = session

    def _base_select(self):
        """Build select query. If model supports soft delete, exclude deleted records."""
        stmt = select(self.model)
        if hasattr(self.model, "deleted_at"):
            stmt = stmt.where(self.model.deleted_at.is_(None))
        return stmt

    def get_by_id(self, id: uuid.UUID) -> Optional[ModelT]:
        """Retrieve record by UUID."""
        stmt = self._base_select().where(self.model.id == id)
        return self.session.execute(stmt).scalar_one_or_none()

    def list(self, skip: int = 0, limit: int = 20) -> List[ModelT]:
        """Retrieve list of active records with pagination."""
        stmt = self._base_select()
        if hasattr(self.model, "created_at"):
            stmt = stmt.order_by(self.model.created_at.desc())
        stmt = stmt.offset(skip).limit(limit)
        return list(self.session.execute(stmt).scalars().all())

    def save(self, entity: ModelT) -> ModelT:
        """Persist or update entity in session."""
        self.session.add(entity)
        self.session.flush() # Sync state with DB but don't commit transaction
        return entity

    def delete(self, entity: ModelT) -> None:
        """Soft delete if the entity supports it; otherwise physically delete."""
        if hasattr(entity, "deleted_at"):
            setattr(entity, "deleted_at", datetime.now(timezone.utc))
            self.session.add(entity)
        else:
            self.session.delete(entity)
        self.session.flush()
