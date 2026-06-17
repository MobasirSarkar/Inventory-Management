import uuid
from typing import Any, List, Optional, Tuple
from sqlalchemy.orm import Session
from app.models.product import Product
from app.repositories.product_repository import ProductRepository
from app.schemas.product import ProductCreate, ProductUpdate
from app.core.exceptions import DuplicateSKUException, ProductNotFoundException
from app.core.cache import cache_service
from app.core.logging import logger

class ProductService:
    """Service class encapsulating Product business logic."""
    
    def __init__(self, db_session: Session):
        self.db = db_session
        self.repo = ProductRepository(db_session)

    def create_product(self, schema: ProductCreate) -> Product:
        """Create a new product, verifying SKU uniqueness."""
        if self.repo.get_by_sku(schema.sku):
            raise DuplicateSKUException()

        product = Product(
            sku=schema.sku,
            name=schema.name,
            price=schema.price,
            stock_quantity=schema.stock_quantity,
            category=schema.category,
            reorder_point=schema.reorder_point,
            supplier=schema.supplier
        )
        
        self.repo.save(product)
        self._invalidate_caches()
        
        logger.info("product_created", sku=product.sku, id=str(product.id))
        return product

    def get_product_by_id(self, product_id: uuid.UUID, check_cache: bool = True) -> Product:
        """Fetch active product by UUID with Valkey caching (600s TTL + jitter)."""
        cache_key = f"inventory:products:id:{product_id}"

        if check_cache:
            cached = cache_service.get(cache_key)
            if cached is not None:
                if cached == "__NOT_FOUND__":
                    raise ProductNotFoundException()
                
                # Reconstruct transient Product model from cache
                from decimal import Decimal
                from datetime import datetime
                return Product(
                    id=uuid.UUID(cached["id"]),
                    sku=cached["sku"],
                    name=cached["name"],
                    price=Decimal(cached["price"]),
                    stock_quantity=cached["stock_quantity"],
                    category=cached["category"],
                    reorder_point=cached["reorder_point"],
                    supplier=cached["supplier"],
                    created_at=datetime.fromisoformat(cached["created_at"]),
                    updated_at=datetime.fromisoformat(cached["updated_at"])
                )

        product = self.repo.get_by_id(product_id)
        if not product:
            # Negative Caching: cache missing records for 60 seconds
            cache_service.set(cache_key, "__NOT_FOUND__", ttl_seconds=60)
            raise ProductNotFoundException()

        # Cache product details (600s TTL + jitter)
        import random
        ttl = 600 + random.randint(0, 120)
        serialized = {
            "id": str(product.id),
            "sku": product.sku,
            "name": product.name,
            "price": str(product.price),
            "stock_quantity": product.stock_quantity,
            "category": product.category,
            "reorder_point": product.reorder_point,
            "supplier": product.supplier,
            "created_at": product.created_at.isoformat(),
            "updated_at": product.updated_at.isoformat()
        }
        cache_service.set(cache_key, serialized, ttl_seconds=ttl)
        return product

    def list_products(
        self,
        search: Optional[str] = None,
        category: Optional[str] = None,
        status: Optional[str] = None,
        sort: Optional[str] = None,
        page: int = 1,
        limit: int = 20
    ) -> Tuple[List[Any], int]:
        """Fetch list of products with search, sorting, filtering, caching, and pagination."""
        skip = (page - 1) * limit
        cache_key = f"inventory:products:list:search={search or ''}:category={category or ''}:status={status or ''}:sort={sort or ''}:skip={skip}:limit={limit}"

        # Try cache lookup
        cached = cache_service.get(cache_key)
        if cached is not None:
            return cached["items"], cached["total"]

        # Fetch from PostgreSQL database
        products, total = self.repo.search_and_paginate(
            search=search, 
            category=category,
            status=status,
            sort=sort, 
            skip=skip, 
            limit=limit
        )

        # Structure data for cache serialization
        serialized_items = [
            {
                "id": str(p.id),
                "sku": p.sku,
                "name": p.name,
                "price": str(p.price), # String preserves numeric precision in JSON
                "stock_quantity": p.stock_quantity,
                "category": p.category,
                "reorder_point": p.reorder_point,
                "supplier": p.supplier,
                "created_at": p.created_at.isoformat(),
                "updated_at": p.updated_at.isoformat()
            }
            for p in products
        ]

        # Write to Valkey (300s TTL + jitter)
        import random
        ttl = 300 + random.randint(0, 60)
        cache_service.set(
            cache_key, 
            {"items": serialized_items, "total": total}, 
            ttl_seconds=ttl
        )

        return products, total

    def update_product(self, product_id: uuid.UUID, schema: ProductUpdate) -> Product:
        """Update fields of an existing active product."""
        product = self.get_product_by_id(product_id, check_cache=False)

        # Update attributes if provided
        update_data = schema.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(product, key, value)

        self.repo.save(product)
        self._invalidate_caches(product_id)
        
        logger.info("product_updated", id=str(product.id))
        return product

    def delete_product(self, product_id: uuid.UUID) -> None:
        """Soft delete a product by UUID."""
        product = self.get_product_by_id(product_id, check_cache=False)
        self.repo.delete(product)
        self._invalidate_caches(product_id)
        
        logger.info("product_deleted", id=str(product.id))

    def _invalidate_caches(self, product_id: Optional[uuid.UUID] = None) -> None:
        """Invalidate all related Valkey cache keys."""
        cache_service.delete_pattern("inventory:products:list:*")
        cache_service.delete("inventory:dashboard")
        if product_id:
            cache_service.delete(f"inventory:products:id:{product_id}")
        logger.info("product_caches_invalidated", product_id=str(product_id) if product_id else None)
