import math
import uuid
from flask import Blueprint, request
from app.core.database import get_db
from app.services.product_service import ProductService
from app.schemas.product import ProductCreate, ProductUpdate, ProductResponse
from app.middleware.validation import validate_request
from app.core.responses import success_response

products_bp = Blueprint("products", __name__)

@products_bp.route("/products", methods=["POST"])
@validate_request(ProductCreate)
def create_product(payload: ProductCreate):
    """Create a new product."""
    with get_db() as db:
        service = ProductService(db)
        product = service.create_product(payload)
        response_data = ProductResponse.model_validate(product).model_dump()
        return success_response(
            data=response_data, 
            message="Product created successfully", 
            status_code=201
        )

@products_bp.route("/products", methods=["GET"])
def list_products():
    """List products with optional search, sorting, filtering, and pagination."""
    search = request.args.get("search")
    category = request.args.get("category")
    status = request.args.get("status")
    sort = request.args.get("sort")
    page = request.args.get("page", 1, type=int)
    limit = request.args.get("limit", 20, type=int)

    # Sanity checks on page and limit
    page = max(1, page)
    limit = max(1, min(100, limit)) # Cap listing limit at 100 for safety

    with get_db() as db:
        service = ProductService(db)
        items, total = service.list_products(
            search=search, 
            category=category,
            status=status,
            sort=sort, 
            page=page, 
            limit=limit
        )
        
        # Parse items (can be dicts from cache or models from DB)
        serialized_items = [
            ProductResponse.model_validate(item).model_dump() 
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
            message="Products retrieved successfully"
        )

@products_bp.route("/products/<uuid:id>", methods=["GET"])
def get_product(id: uuid.UUID):
    """Get details of a specific active product."""
    with get_db() as db:
        service = ProductService(db)
        product = service.get_product_by_id(id)
        response_data = ProductResponse.model_validate(product).model_dump()
        return success_response(
            data=response_data, 
            message="Product retrieved successfully"
        )

@products_bp.route("/products/<uuid:id>", methods=["PUT"])
@validate_request(ProductUpdate)
def update_product(id: uuid.UUID, payload: ProductUpdate):
    """Update details of a specific product."""
    with get_db() as db:
        service = ProductService(db)
        product = service.update_product(id, payload)
        response_data = ProductResponse.model_validate(product).model_dump()
        return success_response(
            data=response_data, 
            message="Product updated successfully"
        )

@products_bp.route("/products/<uuid:id>", methods=["DELETE"])
def delete_product(id: uuid.UUID):
    """Soft delete a product."""
    with get_db() as db:
        service = ProductService(db)
        service.delete_product(id)
        return success_response(
            message="Product soft-deleted successfully"
        )
