from typing import List, Optional, Tuple
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from app.models.customer import Customer
from app.repositories.base_repository import BaseRepository

class CustomerRepository(BaseRepository[Customer]):
    """Repository class for handling Customer database operations."""
    
    def __init__(self, session: Session):
        super().__init__(Customer, session)

    def get_by_email(self, email: str) -> Optional[Customer]:
        """Find active customer by email."""
        stmt = self._base_select().where(Customer.email == email)
        return self.session.execute(stmt).scalar_one_or_none()

    def list_paginated(self, skip: int = 0, limit: int = 20) -> Tuple[List[Customer], int]:
        """Retrieve paginated list of customers and total count."""
        base_stmt = self._base_select()
        
        # Get total matching count
        count_stmt = select(func.count()).select_from(base_stmt.subquery())
        total = self.session.execute(count_stmt).scalar() or 0
        
        # Paginate results
        final_stmt = base_stmt.order_by(Customer.created_at.desc()).offset(skip).limit(limit)
        results = list(self.session.execute(final_stmt).scalars().all())
        
        return results, total
