import uuid
from datetime import datetime
from decimal import Decimal
from typing import List
from sqlalchemy import String, Numeric, DateTime, ForeignKey, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from app.core.database import Base
from app.models.uuid_type import UUIDv7, generate_uuid7

class Order(Base):
    __tablename__ = "orders"

    id: Mapped[uuid.UUID] = mapped_column(
        UUIDv7, 
        primary_key=True, 
        default=generate_uuid7
    )
    customer_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("customers.id"), 
        nullable=False
    )
    total_amount: Mapped[Decimal] = mapped_column(
        Numeric(12, 2), 
        nullable=False
    )
    # Status values: PENDING, COMPLETED, CANCELLED
    status: Mapped[str] = mapped_column(
        String(50), 
        nullable=False, 
        default="PENDING"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), 
        nullable=False, 
        server_default=func.now()
    )

    # Relationships
    customer: Mapped["Customer"] = relationship("Customer")
    items: Mapped[List["OrderItem"]] = relationship(
        "OrderItem", 
        back_populates="order", 
        cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("idx_orders_created_at", "created_at"),
    )

    @property
    def customer_name(self) -> str:
        return self.customer.full_name if self.customer else ""
