import uuid
from decimal import Decimal
from typing import List, Tuple, Optional
from sqlalchemy.orm import Session
from app.models.order import Order
from app.models.order_item import OrderItem
from app.repositories.order_repository import OrderRepository
from app.repositories.customer_repository import CustomerRepository
from app.repositories.product_repository import ProductRepository
from app.schemas.order import OrderCreate
from app.core.exceptions import (
    CustomerNotFoundException,
    ProductNotFoundException,
    InsufficientStockException,
    OrderNotFoundException
)
from app.core.cache import cache_service
from app.core.logging import logger
from app.models.uuid_type import generate_uuid7

class OrderService:
    """Service class encapsulating Order transactional business logic."""
    
    def __init__(self, db_session: Session):
        self.db = db_session
        self.order_repo = OrderRepository(db_session)
        self.customer_repo = CustomerRepository(db_session)
        self.product_repo = ProductRepository(db_session)

    def create_order(self, schema: OrderCreate) -> Order:
        """Create a new order executing inside a strict database transaction."""
        
        # Instantiate Order ID beforehand for reference in OrderItems
        order_id = generate_uuid7()
        
        # Enforce transaction context
        with self.db.begin():
            # 1. Validate Customer
            customer = self.customer_repo.get_by_id(schema.customer_id)
            if not customer:
                raise CustomerNotFoundException()

            total_amount = Decimal("0.00")
            
            # Pre-create the Order skeleton
            order = Order(
                id=order_id,
                customer_id=schema.customer_id,
                total_amount=Decimal("0.00"),
                status="PENDING"
            )
            self.db.add(order)

            # 2. Validate Products, Stock, and create Order Items
            for item_schema in schema.items:
                product = self.product_repo.get_by_id(item_schema.product_id)
                if not product:
                    raise ProductNotFoundException(
                        f"Product with ID {item_schema.product_id} not found"
                    )

                # Check inventory availability
                if product.stock_quantity < item_schema.quantity:
                    raise InsufficientStockException(
                        f"Product {product.name} has insufficient stock. "
                        f"Requested: {item_schema.quantity}, Available: {product.stock_quantity}"
                    )

                # Reduce stock
                product.stock_quantity -= item_schema.quantity
                self.db.add(product)

                # Calculate pricing
                subtotal = product.price * Decimal(item_schema.quantity)
                total_amount += subtotal

                order_item = OrderItem(
                    order_id=order_id,
                    product_id=product.id,
                    quantity=item_schema.quantity,
                    unit_price=product.price,
                    subtotal=subtotal
                )
                self.db.add(order_item)

            # Update Order totals and mark as COMPLETED
            order.total_amount = total_amount
            order.status = "COMPLETED"
            self.db.add(order)
            
        # Commit completes here. Now fetch fully loaded details for response serialization.
        detailed_order = self.order_repo.get_by_id_with_details(order_id)
        
        # Invalidate related caches
        product_ids = [item.product_id for item in detailed_order.items]
        self._invalidate_caches(product_ids)
        
        logger.info(
            "order_created", 
            order_id=str(order_id), 
            customer_id=str(schema.customer_id), 
            total_amount=str(total_amount)
        )
        return detailed_order

    def get_order_by_id(self, order_id: uuid.UUID) -> Order:
        """Fetch order details by UUID."""
        order = self.order_repo.get_by_id_with_details(order_id)
        if not order:
            raise OrderNotFoundException()
        return order

    def list_orders(self, page: int = 1, limit: int = 20) -> Tuple[List[Order], int]:
        """Fetch paginated orders list with total count."""
        skip = (page - 1) * limit
        return self.order_repo.list_paginated(skip, limit)

    def cancel_order(self, order_id: uuid.UUID) -> Order:
        """Cancel an order, refunding product stock quantities in a transaction."""
        with self.db.begin():
            detailed_order = self.order_repo.get_by_id_with_details(order_id)
            if not detailed_order:
                raise OrderNotFoundException()
            
            if detailed_order.status == "CANCELLED":
                return detailed_order

            # Revert stock quantities
            product_ids = []
            for item in detailed_order.items:
                product = self.product_repo.get_by_id(item.product_id)
                if product:
                    product.stock_quantity += item.quantity
                    self.db.add(product)
                    product_ids.append(product.id)
            
            detailed_order.status = "CANCELLED"
            self.db.add(detailed_order)

        self._invalidate_caches(product_ids)
        
        logger.info("order_cancelled", order_id=str(order_id))
        return detailed_order

    def _invalidate_caches(self, product_ids: Optional[List[uuid.UUID]] = None) -> None:
        """Invalidate Valkey caches for products (stock modified) and dashboard metrics."""
        cache_service.delete_pattern("inventory:products:list:*")
        cache_service.delete("inventory:dashboard")
        if product_ids:
            for pid in product_ids:
                cache_service.delete(f"inventory:products:id:{pid}")
        logger.info("order_caches_invalidated", product_ids=[str(p) for p in product_ids] if product_ids else [])
