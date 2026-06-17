import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from contextlib import contextmanager

# Global variable to hold the active test session
_active_session = None

class ActiveSessionProxy:
    def __call__(self, *args, **kwargs):
        global _active_session
        if _active_session is None:
            raise RuntimeError("No active test session configured")
        return _active_session

# 1. Monkeypatch SessionLocal immediately before other imports
import app.core.database
app.core.database.SessionLocal = ActiveSessionProxy()

# Override get_db context manager to yield the proxy session
@contextmanager
def test_get_db():
    global _active_session
    if _active_session is None:
        raise RuntimeError("No active test session configured")
    yield _active_session

app.core.database.get_db = test_get_db

# 2. Safely import Base, models, and Flask app
from app.core.database import Base
from app.models import Product, Customer, Order, OrderItem
from app.app import create_app

class MockCacheClient:
    def ping(self):
        return True

class MockCacheService:
    client = MockCacheClient()
    def get(self, key):
        return None
    def set(self, key, value, ttl_seconds=None, **kwargs):
        return True
    def delete(self, key):
        return True
    def delete_pattern(self, pattern):
        return True

@pytest.fixture(autouse=True)
def mock_cache(monkeypatch):
    monkeypatch.setattr("app.services.product_service.cache_service", MockCacheService())
    monkeypatch.setattr("app.services.dashboard_service.cache_service", MockCacheService())
    monkeypatch.setattr("app.services.order_service.cache_service", MockCacheService())
    monkeypatch.setattr("app.api.v1.health.cache_service", MockCacheService())

@pytest.fixture(scope="function")
def db_engine():
    # Fresh engine per test to ensure total database isolation
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False}
    )
    Base.metadata.create_all(bind=engine)
    yield engine
    Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="function")
def db_session(db_engine):
    global _active_session
    
    # Create session linked to the test engine
    TestSessionLocal = sessionmaker(
        bind=db_engine,
        autocommit=False,
        autoflush=False
    )
    _active_session = TestSessionLocal()
    
    yield _active_session
    
    _active_session.close()
    _active_session = None

@pytest.fixture(scope="function")
def app(db_session):
    flask_app = create_app()
    yield flask_app

@pytest.fixture(scope="function")
def client(app):
    return app.test_client()
