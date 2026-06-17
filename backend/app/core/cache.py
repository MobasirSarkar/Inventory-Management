import json
from typing import Any, Optional
import redis
from app.core.config import settings
from app.core.logging import logger

class CacheService:
    """Wrapper Service for Valkey (Redis-compatible) cache client."""
    def __init__(self):
        try:
            # decode_responses=True automatically decodes bytes to strings
            self.client = redis.from_url(settings.VALKEY_URL, decode_responses=True)
            self.client.ping()
            logger.info("cache_connection_established", url=settings.VALKEY_URL)
        except Exception as e:
            logger.error("cache_connection_failed", url=settings.VALKEY_URL, error=str(e))
            self.client = None

    def get(self, key: str) -> Optional[Any]:
        if not self.client:
            return None
        try:
            data = self.client.get(key)
            if data:
                logger.info("cache_hit", key=key)
                return json.loads(data)
            logger.info("cache_miss", key=key)
            return None
        except Exception as e:
            logger.error("cache_get_error", key=key, error=str(e))
            return None

    def set(self, key: str, value: Any, ttl_seconds: int = 300) -> bool:
        if not self.client:
            return False
        try:
            serialized = json.dumps(value)
            self.client.set(key, serialized, ex=ttl_seconds)
            logger.info("cache_set", key=key, ttl=ttl_seconds)
            return True
        except Exception as e:
            logger.error("cache_set_error", key=key, error=str(e))
            return False

    def delete(self, key: str) -> bool:
        if not self.client:
            return False
        try:
            res = self.client.delete(key)
            logger.info("cache_invalidate", key=key, status="deleted" if res else "not_found")
            return bool(res)
        except Exception as e:
            logger.error("cache_delete_error", key=key, error=str(e))
            return False

    def delete_pattern(self, pattern: str) -> bool:
        """Invalidate all keys matching a specific glob pattern."""
        if not self.client:
            return False
        try:
            keys = self.client.keys(pattern)
            if keys:
                self.client.delete(*keys)
                logger.info("cache_invalidate_pattern", pattern=pattern, count=len(keys))
                return True
            return False
        except Exception as e:
            logger.error("cache_delete_pattern_error", pattern=pattern, error=str(e))
            return False

cache_service = CacheService()
