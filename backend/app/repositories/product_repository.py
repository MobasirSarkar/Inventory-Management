from typing import List, Optional, Tuple
from sqlalchemy import select, or_, desc, asc, func
from sqlalchemy.orm import Session
from app.models.product import Product
from app.repositories.base_repository import BaseRepository

class ProductRepository(BaseRepository[Product]):
    """Repository class for handling Product entity queries."""
    
    def __init__(self, session: Session):
        super().__init__(Product, session)

    def get_by_sku(self, sku: str) -> Optional[Product]:
        """Find product by unique SKU."""
        stmt = self._base_select().where(Product.sku == sku)
        return self.session.execute(stmt).scalar_one_or_none()

    def search_and_paginate(
        self,
        search: Optional[str] = None,
        category: Optional[str] = None,
        status: Optional[str] = None,
        sort: Optional[str] = None, # format: "name", "price", "-name", "-price"
        skip: int = 0,
        limit: int = 20
    ) -> Tuple[List[Product], int]:
        """Search products with SKU/Name matching, sorting, filtering, and pagination.
        
        Returns:
            Tuple of (list_of_products, total_count)
        """
        # Base query excluding soft deleted records
        base_stmt = self._base_select()

        # Apply search pattern to name or SKU
        if search:
            search_pattern = f"%{search}%"
            base_stmt = base_stmt.where(
                or_(
                    Product.name.ilike(search_pattern),
                    Product.sku.ilike(search_pattern)
                )
            )

        # Apply category filter
        if category and category.lower() != "all":
            base_stmt = base_stmt.where(Product.category.ilike(category))

        # Apply status filter
        if status:
            if status == "in_stock":
                base_stmt = base_stmt.where(Product.stock_quantity > Product.reorder_point)
            elif status == "low_stock":
                base_stmt = base_stmt.where(Product.stock_quantity <= Product.reorder_point, Product.stock_quantity > 0)
            elif status == "out_of_stock":
                base_stmt = base_stmt.where(Product.stock_quantity == 0)

        # Get total matching records count
        count_stmt = select(func.count()).select_from(base_stmt.subquery())
        total = self.session.execute(count_stmt).scalar() or 0

        # Apply sorting
        if sort:
            is_desc = sort.startswith("-")
            field = sort.lstrip("-")
            
            # Ensure sorting field is valid on Product model
            col = getattr(Product, field, None)
            if col is not None:
                base_stmt = base_stmt.order_by(desc(col) if is_desc else asc(col))
        else:
            # Default sorting by created_at desc
            base_stmt = base_stmt.order_by(Product.created_at.desc())

        # Apply pagination offset/limit
        final_stmt = base_stmt.offset(skip).limit(limit)
        results = list(self.session.execute(final_stmt).scalars().all())

        return results, total
