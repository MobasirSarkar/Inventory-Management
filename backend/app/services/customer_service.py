import uuid
from typing import List, Tuple
from sqlalchemy.orm import Session
from app.models.customer import Customer
from app.repositories.customer_repository import CustomerRepository
from app.schemas.customer import CustomerCreate
from app.core.exceptions import DuplicateEmailException, CustomerNotFoundException
from app.core.cache import cache_service
from app.core.logging import logger

class CustomerService:
    """Service class encapsulating Customer business logic."""
    
    def __init__(self, db_session: Session):
        self.db = db_session
        self.repo = CustomerRepository(db_session)

    def create_customer(self, schema: CustomerCreate) -> Customer:
        """Create a new customer, verifying email uniqueness."""
        email_clean = schema.clean_email
        if self.repo.get_by_email(email_clean):
            raise DuplicateEmailException()

        customer = Customer(
            full_name=schema.full_name,
            email=email_clean,
            phone=schema.phone
        )
        
        self.repo.save(customer)
        
        # Invalidate dashboard metrics as customer counts change
        cache_service.delete("inventory:dashboard")
        
        logger.info("customer_created", email=customer.email, id=str(customer.id))
        return customer

    def get_customer_by_id(self, customer_id: uuid.UUID, check_cache: bool = True) -> Customer:
        """Fetch customer by UUID with Valkey caching (600s TTL + jitter)."""
        cache_key = f"inventory:customers:id:{customer_id}"

        if check_cache:
            cached = cache_service.get(cache_key)
            if cached is not None:
                if cached == "__NOT_FOUND__":
                    raise CustomerNotFoundException()
                
                # Reconstruct transient Customer model from cache
                from datetime import datetime
                return Customer(
                    id=uuid.UUID(cached["id"]),
                    full_name=cached["full_name"],
                    email=cached["email"],
                    phone=cached.get("phone"),
                    created_at=datetime.fromisoformat(cached["created_at"]),
                    updated_at=datetime.fromisoformat(cached["updated_at"])
                )

        customer = self.repo.get_by_id(customer_id)
        if not customer:
            # Negative Caching: cache missing records for 60 seconds
            cache_service.set(cache_key, "__NOT_FOUND__", ttl_seconds=60)
            raise CustomerNotFoundException()

        # Cache customer details (600s TTL + jitter)
        import random
        ttl = 600 + random.randint(0, 120)
        serialized = {
            "id": str(customer.id),
            "full_name": customer.full_name,
            "email": customer.email,
            "phone": customer.phone,
            "created_at": customer.created_at.isoformat(),
            "updated_at": customer.updated_at.isoformat()
        }
        cache_service.set(cache_key, serialized, ttl_seconds=ttl)
        return customer

    def list_customers(self, page: int = 1, limit: int = 20) -> Tuple[List[Customer], int]:
        """Fetch list of customers with pagination and total count."""
        skip = (page - 1) * limit
        return self.repo.list_paginated(skip, limit)

    def delete_customer(self, customer_id: uuid.UUID) -> None:
        """Soft delete customer by UUID."""
        customer = self.get_customer_by_id(customer_id, check_cache=False)
        self.repo.delete(customer)
        
        # Invalidate related cache keys
        cache_service.delete(f"inventory:customers:id:{customer_id}")
        cache_service.delete("inventory:dashboard")
        
        logger.info("customer_deleted", id=str(customer.id))
