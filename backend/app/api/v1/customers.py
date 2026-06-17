import math
import uuid
from flask import Blueprint, request
from app.core.database import get_db
from app.services.customer_service import CustomerService
from app.schemas.customer import CustomerCreate, CustomerResponse
from app.middleware.validation import validate_request
from app.core.responses import success_response

customers_bp = Blueprint("customers", __name__)

@customers_bp.route("/customers", methods=["POST"])
@validate_request(CustomerCreate)
def create_customer(payload: CustomerCreate):
    """Register a new customer."""
    with get_db() as db:
        service = CustomerService(db)
        customer = service.create_customer(payload)
        response_data = CustomerResponse.model_validate(customer).model_dump()
        return success_response(
            data=response_data, 
            message="Customer created successfully", 
            status_code=201
        )

@customers_bp.route("/customers", methods=["GET"])
def list_customers():
    """List customers with pagination."""
    page = request.args.get("page", 1, type=int)
    limit = request.args.get("limit", 20, type=int)

    page = max(1, page)
    limit = max(1, min(100, limit))

    with get_db() as db:
        service = CustomerService(db)
        items, total = service.list_customers(page=page, limit=limit)
        
        serialized_items = [
            CustomerResponse.model_validate(item).model_dump() 
            for item in items
        ]
        
        pagination_payload = {
            "items": serialized_items,
            "pagination": {
                "total": total,
                "page": page,
                "limit": limit,
                "pages": math.ceil(total / limit) if limit > 0 else 1
            }
        }
        
        return success_response(
            data=pagination_payload, 
            message="Customers retrieved successfully"
        )

@customers_bp.route("/customers/<uuid:id>", methods=["GET"])
def get_customer(id: uuid.UUID):
    """Retrieve details of a specific active customer."""
    with get_db() as db:
        service = CustomerService(db)
        customer = service.get_customer_by_id(id)
        response_data = CustomerResponse.model_validate(customer).model_dump()
        return success_response(
            data=response_data, 
            message="Customer retrieved successfully"
        )

@customers_bp.route("/customers/<uuid:id>", methods=["DELETE"])
def delete_customer(id: uuid.UUID):
    """Soft delete a customer."""
    with get_db() as db:
        service = CustomerService(db)
        service.delete_customer(id)
        return success_response(
            message="Customer soft-deleted successfully"
        )
