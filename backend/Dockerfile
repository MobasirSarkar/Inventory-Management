# Stage 1: Build dependencies
FROM python:3.13-slim AS builder

WORKDIR /build

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

# Stage 2: Production runner
FROM python:3.13-slim AS runner

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Create non-root user
RUN groupadd -g 1000 appgroup && \
    useradd -r -u 1000 -g appgroup -d /app appuser

# Copy installed dependencies
COPY --from=builder --chown=appuser:appgroup /root/.local /app/.local
ENV PATH=/app/.local/bin:$PATH
ENV PYTHONUNBUFFERED=1

# Set ownership of app directory
RUN chown -R appuser:appgroup /app

# Switch to non-root user
USER appuser

# Copy code with correct permissions
COPY --chown=appuser:appgroup requirements.txt .
COPY --chown=appuser:appgroup wsgi.py .
COPY --chown=appuser:appgroup alembic.ini .
COPY --chown=appuser:appgroup migrations/ migrations/
COPY --chown=appuser:appgroup app/ app/
COPY --chown=appuser:appgroup entrypoint.sh .

RUN chmod +x entrypoint.sh

EXPOSE 8000

ENTRYPOINT ["./entrypoint.sh"]
