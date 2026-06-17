import os
from pydantic import BaseModel, Field

class Settings(BaseModel):
    APP_ENV: str = Field(default_factory=lambda: os.getenv("APP_ENV", "production"))
    
    # PostgreSQL Configuration
    DB_HOST: str = Field(default_factory=lambda: os.getenv("DB_HOST", "postgres"))
    DB_PORT: int = Field(default_factory=lambda: int(os.getenv("DB_PORT", "5432")))
    DB_NAME: str = Field(default_factory=lambda: os.getenv("DB_NAME", "inventory"))
    DB_USER: str = Field(default_factory=lambda: os.getenv("DB_USER", "postgres"))
    DB_PASSWORD: str = Field(default_factory=lambda: os.getenv("DB_PASSWORD", "postgres"))
    
    # Valkey Configuration
    VALKEY_URL: str = Field(default_factory=lambda: os.getenv("VALKEY_URL", "redis://valkey:6379"))

    @property
    def database_url(self) -> str:
        query = ""
        if self.DB_HOST not in ("localhost", "127.0.0.1", "postgres", "inventory_postgres"):
            query = "?sslmode=require"
        return f"postgresql+psycopg://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}{query}"

settings = Settings()
