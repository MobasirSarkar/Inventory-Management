import math
import uuid
from flask import Blueprint, request
from app.core.database import get_db
from app.services.order_service import OrderService
from app.schemas.order import OrderCreate, OrderResponse
from app.middleware.validation import validate_request
from app.core.responses import success_response

orders_bp = Blueprint("orders", __name__)

@orders_bp.route("/orders", methods=["POST"])
@validate_request(OrderCreate)
def create_order(payload: OrderCreate):
    """Place a new order (executes in a transaction)."""
    with get_db() as db:
        service = OrderService(db)
        order = service.create_order(payload)
        response_data = OrderResponse.model_validate(order).model_dump()
        return success_response(
            data=response_data, 
            message="Order placed successfully", 
            status_code=201
        )

@orders_bp.route("/orders", methods=["GET"])
def list_orders():
    """List orders with pagination."""
    page = request.args.get("page", 1, type=int)
    limit = request.args.get("limit", 20, type=int)

    page = max(1, page)
    limit = max(1, min(100, limit))

    with get_db() as db:
        service = OrderService(db)
        items, total = service.list_orders(page=page, limit=limit)
        
        serialized_items = [
            OrderResponse.model_validate(item).model_dump() 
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
            message="Orders retrieved successfully"
        )

@orders_bp.route("/orders/<uuid:id>", methods=["GET"])
def get_order(id: uuid.UUID):
    """Retrieve details of a specific order."""
    with get_db() as db:
        service = OrderService(db)
        order = service.get_order_by_id(id)
        response_data = OrderResponse.model_validate(order).model_dump()
        return success_response(
            data=response_data, 
            message="Order retrieved successfully"
        )

@orders_bp.route("/orders/<uuid:id>", methods=["DELETE"])
def cancel_order(id: uuid.UUID):
    """Cancel an order and refund its product inventory."""
    with get_db() as db:
        service = OrderService(db)
        order = service.cancel_order(id)
        response_data = OrderResponse.model_validate(order).model_dump()
        return success_response(
            data=response_data, 
            message="Order cancelled successfully"
        )
