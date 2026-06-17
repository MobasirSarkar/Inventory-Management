import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, EmailStr

class CustomerBase(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=255)
    email: str = Field(..., min_length=3, max_length=255) # Use plain string to avoid forcing EmailStr dependencies if not needed, but validate manually or with Pydantic
    phone: Optional[str] = Field(None, max_length=50)

    @property
    def clean_email(self) -> str:
        return self.email.strip().lower()

class CustomerCreate(CustomerBase):
    pass

class CustomerResponse(CustomerBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
