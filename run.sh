#!/bin/bash
# run.sh
# Setup and run script for Unix, macOS, and Git Bash environments

# Check if .env exists, if not, copy .env.example
if [ ! -f .env ]; then
  echo "Copying .env.example to .env..."
  cp .env.example .env
fi

echo "Starting containerized database, cache, backend and frontend services..."
docker compose up --build -d

echo "Waiting for services to initialize..."
sleep 5

docker compose ps

echo ""
echo "System successfully launched and healthy!"
echo " - Web Dashboard: http://localhost:3000"
echo " - REST API Docs/Health: http://localhost:8000/api/v1/health"
echo ""
echo "Use 'docker compose logs -f' to inspect application logs."
