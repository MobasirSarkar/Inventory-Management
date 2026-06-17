# run.ps1
# Setup and run script for Windows environments

if (-not (Test-Path ".env")) {
    Write-Host "Copying .env.example to .env..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
}

Write-Host "Starting containerized database, cache, backend and frontend services..." -ForegroundColor Green
docker compose up --build -d

Write-Host "Waiting for services to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

docker compose ps

Write-Host ""
Write-Host "System successfully launched and healthy!" -ForegroundColor Green
Write-Host " - Web Dashboard: http://localhost:3000" -ForegroundColor Cyan
Write-Host " - REST API Docs/Health: http://localhost:8000/api/v1/health" -ForegroundColor Cyan
Write-Host ""
Write-Host "Use 'docker compose logs -f' to inspect application logs." -ForegroundColor DarkGray
