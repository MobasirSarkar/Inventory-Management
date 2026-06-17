import uuid
from datetime import datetime
from decimal import Decimal
from typing import Optional
from pydantic import BaseModel, Field, field_validator

class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    price: Decimal = Field(..., gt=0)
    stock_quantity: int = Field(..., ge=0)
    category: str = Field("General", min_length=1, max_length=100)
    reorder_point: int = Field(10, ge=0)
    supplier: str = Field("Default Supplier", min_length=1, max_length=255)

class ProductCreate(ProductBase):
    sku: str = Field(..., min_length=3, max_length=100)

    @field_validator("sku")
    @classmethod
    def validate_sku(cls, v: str) -> str:
        if not v.isalnum() and not any(char in v for char in "-_"):
            raise ValueError("SKU must contain only alphanumeric characters, dashes, or underscores")
        return v.upper()

class ProductUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    price: Optional[Decimal] = Field(None, gt=0)
    stock_quantity: Optional[int] = Field(None, ge=0)
    category: Optional[str] = Field(None, min_length=1, max_length=100)
    reorder_point: Optional[int] = Field(None, ge=0)
    supplier: Optional[str] = Field(None, min_length=1, max_length=255)

class ProductResponse(ProductBase):
    id: uuid.UUID
    sku: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
