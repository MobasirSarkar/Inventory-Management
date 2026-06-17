from typing import Any, Dict, Optional

class APIException(Exception):
    """Base exception class for all custom API errors."""
    status_code: int = 400
    message: str = "An error occurred"

    def __init__(self, message: Optional[str] = None, status_code: Optional[int] = None, errors: Optional[Any] = None):
        super().__init__(message or self.message)
        if message:
            self.message = message
        if status_code is not None:
            self.status_code = status_code
        self.errors = errors

    def to_dict(self) -> Dict[str, Any]:
        rv = {"success": False, "message": self.message}
        if self.errors is not None:
            rv["errors"] = self.errors
        return rv

class NotFoundException(APIException):
    status_code = 404
    message = "Resource not found"

class ConflictException(APIException):
    status_code = 409
    message = "Resource conflict"

class BadRequestException(APIException):
    status_code = 400
    message = "Bad request"

# --- Domain Specific Exceptions ---

class DuplicateSKUException(ConflictException):
    message = "Product with this SKU already exists"

class DuplicateEmailException(ConflictException):
    message = "Customer with this email already exists"

class ProductNotFoundException(NotFoundException):
    message = "Product not found"

class CustomerNotFoundException(NotFoundException):
    message = "Customer not found"

class InsufficientStockException(BadRequestException):
    message = "Insufficient stock available for this product"

class OrderNotFoundException(NotFoundException):
    message = "Order not found"
