from functools import wraps
from typing import Type
from flask import request
from pydantic import BaseModel, ValidationError
from app.core.responses import error_response

def validate_request(schema_class: Type[BaseModel]):
    """Decorator to validate JSON request bodies against a Pydantic schema class.
    
    If validation passes, the parsed schema instance is injected into the route handler
    as the keyword argument `payload`.
    """
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            json_data = request.get_json(silent=True)
            if json_data is None:
                return error_response(
                    message="Request body must be valid JSON", 
                    status_code=400
                )
            
            try:
                # Validate JSON against Pydantic schema
                validated_data = schema_class.model_validate(json_data)
            except ValidationError as e:
                # Structure validation errors as: { "field": ["error message"] }
                errors = {}
                for error in e.errors():
                    # Format nested location fields as dot-separated string
                    field = ".".join(str(loc) for loc in error["loc"])
                    msg = error["msg"]
                    errors.setdefault(field, []).append(msg)
                
                return error_response(
                    message="Request validation failed", 
                    status_code=400, 
                    errors=errors
                )
            
            # Inject validated Pydantic model into the route handler arguments
            kwargs["payload"] = validated_data
            return f(*args, **kwargs)
        return decorated_function
    return decorator
