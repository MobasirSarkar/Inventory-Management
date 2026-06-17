import uuid
from sqlalchemy.types import TypeDecorator, CHAR
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from uuid6 import uuid7

class UUIDv7(TypeDecorator):
    """SQLAlchemy TypeDecorator for native PostgreSQL UUID mapping to UUIDv7.
    Falls back to CHAR(36) in non-Postgres environments (e.g. SQLite for testing).
    """
    impl = PG_UUID
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == "postgresql":
            return dialect.type_descriptor(PG_UUID(as_uuid=True))
        else:
            return dialect.type_descriptor(CHAR(36))

    def process_bind_param(self, value, dialect):
        if value is None:
            return value
        if isinstance(value, uuid.UUID):
            return value if dialect.name == "postgresql" else str(value)
        try:
            parsed = uuid.UUID(str(value))
            return parsed if dialect.name == "postgresql" else str(parsed)
        except ValueError:
            return value

    def process_result_value(self, value, dialect):
        if value is None:
            return value
        if isinstance(value, uuid.UUID):
            return value
        return uuid.UUID(str(value))

# A helper default factory for columns
def generate_uuid7() -> uuid.UUID:
    return uuid7()
