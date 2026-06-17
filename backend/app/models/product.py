import uuid
from datetime import datetime
from decimal import Decimal
from typing import Optional
from sqlalchemy import String, Numeric, DateTime, Index, CheckConstraint
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func
from app.core.database import Base
from app.models.uuid_type import UUIDv7, generate_uuid7

class Product(Base):
    __tablename__ = "products"

    id: Mapped[uuid.UUID] = mapped_column(
        UUIDv7, 
        primary_key=True, 
        default=generate_uuid7
    )
    sku: Mapped[str] = mapped_column(
        String(100), 
        unique=True, 
        nullable=False, 
        index=True
    )
    name: Mapped[str] = mapped_column(
        String(255), 
        nullable=False, 
        index=True
    )
    price: Mapped[Decimal] = mapped_column(
        Numeric(12, 2), 
        nullable=False
    )
    stock_quantity: Mapped[int] = mapped_column(
        nullable=False
    )
    category: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        default="General",
        server_default="General",
        index=True
    )
    reorder_point: Mapped[int] = mapped_column(
        nullable=False,
        default=10,
        server_default="10"
    )
    supplier: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        default="Default Supplier",
        server_default="Default Supplier",
        index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), 
        nullable=False, 
        server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), 
        nullable=False, 
        server_default=func.now(), 
        onupdate=func.now()
    )
    deleted_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), 
        nullable=True
    )

    __table_args__ = (
        CheckConstraint("price > 0", name="check_product_price_positive"),
        CheckConstraint("stock_quantity >= 0", name="check_product_stock_non_negative"),
        Index("idx_products_sku", "sku"),
        Index("idx_products_name", "name"),
        Index("idx_products_created_at", "created_at"),
    )
