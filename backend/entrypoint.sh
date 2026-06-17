#!/bin/sh
set -e

echo "Waiting for database and cache services to be ready..."
python -c "
import socket, sys, time, urllib.parse, os

# Check Postgres
db_host = os.getenv('DB_HOST', 'postgres')
db_port = int(os.getenv('DB_PORT', '5432'))

# Check Valkey/Redis
redis_url = os.getenv('VALKEY_URL', 'redis://valkey:6379')
parsed_redis = urllib.parse.urlparse(redis_url)
redis_host = parsed_redis.hostname or 'valkey'
redis_port = parsed_redis.port or 6379

def wait_for_port(host, port, name):
    print(f'Checking {name} at {host}:{port}...')
    for i in range(30):
        try:
            with socket.create_connection((host, port), timeout=2):
                print(f'{name} is online!')
                return True
        except (socket.timeout, ConnectionRefusedError):
            time.sleep(1)
    print(f'Timeout waiting for {name}')
    return False

if not wait_for_port(db_host, db_port, 'PostgreSQL'):
    sys.exit(1)

if not wait_for_port(redis_host, redis_port, 'Valkey'):
    sys.exit(1)
"

# Run Alembic migrations if configured
if [ -d "migrations" ]; then
    echo "Running database migrations..."
    alembic upgrade head
else
    echo "No migrations directory found, skipping."
fi

# Run seed script if it exists
if [ -f "app/seed.py" ]; then
    echo "Running seed check..."
    python -m app.seed
fi

echo "Booting WSGI app with Gunicorn..."
exec gunicorn --bind 0.0.0.0:8000 wsgi:app --workers 4 --threads 2 --access-logfile - --error-logfile -
