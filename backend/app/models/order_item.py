import uuid
from decimal import Decimal
from sqlalchemy import Numeric, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base
from app.models.uuid_type import UUIDv7, generate_uuid7

class OrderItem(Base):
    __tablename__ = "order_items"

    id: Mapped[uuid.UUID] = mapped_column(
        UUIDv7, 
        primary_key=True, 
        default=generate_uuid7
    )
    order_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("orders.id"), 
        nullable=False
    )
    product_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("products.id"), 
        nullable=False
    )
    quantity: Mapped[int] = mapped_column(
        nullable=False
    )
    unit_price: Mapped[Decimal] = mapped_column(
        Numeric(12, 2), 
        nullable=False
    )
    subtotal: Mapped[Decimal] = mapped_column(
        Numeric(12, 2), 
        nullable=False
    )

    # Relationships
    order: Mapped["Order"] = relationship("Order", back_populates="items")
    product: Mapped["Product"] = relationship("Product")

    @property
    def product_name(self) -> str:
        return self.product.name if self.product else ""
