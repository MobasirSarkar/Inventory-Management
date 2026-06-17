from typing import Any, Optional, Tuple
from flask import jsonify, Response

def success_response(
    data: Any = None, 
    message: str = "Success", 
    status_code: int = 200
) -> Tuple[Response, int]:
    """Return a uniform JSON success payload."""
    payload = {
        "success": True,
        "message": message
    }
    if data is not None:
        payload["data"] = data
        
    return jsonify(payload), status_code

def error_response(
    message: str = "An error occurred", 
    status_code: int = 400, 
    errors: Optional[Any] = None
) -> Tuple[Response, int]:
    """Return a uniform JSON error payload."""
    payload = {
        "success": False,
        "message": message
    }
    if errors is not None:
        payload["errors"] = errors
        
    return jsonify(payload), status_code
