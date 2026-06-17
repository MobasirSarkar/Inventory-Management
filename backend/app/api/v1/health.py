from flask import Blueprint
from sqlalchemy import text
from app.core.database import get_db
from app.core.cache import cache_service
from app.core.responses import success_response, error_response
from app.core.logging import logger

health_bp = Blueprint("health", __name__)

@health_bp.route("/health", methods=["GET"])
def check_health():
    """Health check endpoint checking database and cache health status.
    
    Fails with HTTP 503 if PostgreSQL or Valkey is unreachable.
    """
    db_ok = False
    cache_ok = False
    
    # 1. Test database connection
    try:
        with get_db() as db:
            db.execute(text("SELECT 1"))
            db_ok = True
    except Exception as e:
        logger.error("health_check_database_unreachable", error=str(e))
        
    # 2. Test cache connection
    try:
        if cache_service.client is not None:
            cache_service.client.ping()
            cache_ok = True
    except Exception as e:
        logger.error("health_check_cache_unreachable", error=str(e))

    # Compile status details
    details = {
        "status": "healthy" if (db_ok and cache_ok) else "unhealthy",
        "postgres": "healthy" if db_ok else "unhealthy",
        "valkey": "healthy" if cache_ok else "unhealthy"
    }

    status_code = 200 if (db_ok and cache_ok) else 503
    from flask import jsonify
    return jsonify(details), status_code
