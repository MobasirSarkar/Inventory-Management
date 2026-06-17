from flask import Flask, request, make_response
from sqlalchemy.exc import IntegrityError
from pydantic import ValidationError
from app.core.exceptions import APIException
from app.core.responses import error_response
from app.core.logging import setup_logging, logger
from app.core.config import settings

def create_app() -> Flask:
    """Flask application factory configuring logging, routing, CORS, and error handlers."""
    # 1. Setup structured logging
    setup_logging()
    
    app = Flask(__name__)

    # 2. Setup lightweight native CORS headers
    @app.before_request
    def handle_options():
        if request.method == "OPTIONS":
            return "", 204

    @app.after_request
    def add_cors_headers(response):
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type,Authorization"
        response.headers["Access-Control-Allow-Methods"] = "GET,PUT,POST,DELETE,OPTIONS"
        return response

    @app.route("/", methods=["GET"])
    def index():
        """Root endpoint returning service identity for deployment checkers."""
        return {
            "status": "online", 
            "service": "NexusFlow API Gateway", 
            "version": "1.0.0"
        }, 200

    # 3. Register V1 API blueprints
    from app.api.v1.products import products_bp
    from app.api.v1.customers import customers_bp
    from app.api.v1.orders import orders_bp
    from app.api.v1.dashboard import dashboard_bp
    from app.api.v1.health import health_bp

    app.register_blueprint(products_bp, url_prefix="/api/v1")
    app.register_blueprint(customers_bp, url_prefix="/api/v1")
    app.register_blueprint(orders_bp, url_prefix="/api/v1")
    app.register_blueprint(dashboard_bp, url_prefix="/api/v1")
    app.register_blueprint(health_bp, url_prefix="/api/v1")

    # 4. Global Exception Mapping
    @app.errorhandler(APIException)
    def handle_api_exception(e: APIException):
        """Map custom API exceptions to the standard JSON error payload."""
        return error_response(
            message=e.message, 
            status_code=e.status_code, 
            errors=e.errors
        )

    @app.errorhandler(ValidationError)
    def handle_validation_error(e: ValidationError):
        """Map raw Pydantic validation errors to 400 Bad Request."""
        errors = {}
        for error in e.errors():
            field = ".".join(str(loc) for loc in error["loc"])
            msg = error["msg"]
            errors.setdefault(field, []).append(msg)
        return error_response(
            message="Request validation failed", 
            status_code=400, 
            errors=errors
        )

    @app.errorhandler(IntegrityError)
    def handle_integrity_error(e: IntegrityError):
        """Map database unique constraint violations to 409 Conflict."""
        logger.warn("database_integrity_error", error=str(e.orig))
        return error_response(
            message="A database constraint conflict occurred (possibly duplicate unique key)", 
            status_code=409
        )

    from werkzeug.exceptions import HTTPException

    @app.errorhandler(HTTPException)
    def handle_http_exception(e: HTTPException):
        """Map standard Werkzeug HTTP exceptions (like 404 Not Found) to custom JSON payloads."""
        return error_response(
            message=e.description or "HTTP error occurred",
            status_code=e.code or 400
        )

    @app.errorhandler(Exception)
    def handle_generic_exception(e: Exception):
        """Catch all generic server exceptions, logging stack details to console/JSON."""
        logger.error("unhandled_server_exception", error=str(e), exc_info=True)
        message = str(e) if settings.APP_ENV != "production" else "An unexpected server error occurred"
        return error_response(
            message=message, 
            status_code=500
        )

    logger.info("application_initialized_successfully")
    return app

# WSGI compatibility entrypoint
app = create_app()
