import uuid
from typing import List, Optional, Tuple
from sqlalchemy import select, func
from sqlalchemy.orm import Session, joinedload
from app.models.order import Order
from app.models.order_item import OrderItem
from app.repositories.base_repository import BaseRepository

class OrderRepository(BaseRepository[Order]):
    """Repository class for handling Order database operations."""
    
    def __init__(self, session: Session):
        super().__init__(Order, session)

    def get_by_id_with_details(self, id: uuid.UUID) -> Optional[Order]:
        """Fetch order with customer and all item/product details in a single query."""
        stmt = (
            select(Order)
            .where(Order.id == id)
            .options(
                joinedload(Order.customer),
                joinedload(Order.items).joinedload(OrderItem.product)
            )
        )
        return self.session.execute(stmt).unique().scalar_one_or_none()

    def list_paginated(self, skip: int = 0, limit: int = 20) -> Tuple[List[Order], int]:
        """Fetch paginated orders list with customer details."""
        stmt = (
            select(Order)
            .options(joinedload(Order.customer))
            .order_by(Order.created_at.desc())
        )
        
        # Get count
        count_stmt = select(func.count()).select_from(stmt.subquery())
        total = self.session.execute(count_stmt).scalar() or 0
        
        # Apply pagination
        final_stmt = stmt.offset(skip).limit(limit)
        results = list(self.session.execute(final_stmt).unique().scalars().all())
        
        return results, total
