from flask import Blueprint
from app.core.database import get_db
from app.services.dashboard_service import DashboardService
from app.schemas.dashboard import DashboardMetricsResponse
from app.core.responses import success_response

dashboard_bp = Blueprint("dashboard", __name__)

@dashboard_bp.route("/dashboard", methods=["GET"])
def get_dashboard_metrics():
    """Retrieve system dashboard metrics (cached in Valkey)."""
    with get_db() as db:
        service = DashboardService(db)
        metrics = service.get_metrics()
        response_data = DashboardMetricsResponse.model_validate(metrics).model_dump()
        return success_response(
            data=response_data, 
            message="Dashboard metrics retrieved successfully"
        )
