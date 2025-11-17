# TECNOPHONE - COMANDO AUTOMATIZADO SIMPLE
param([string]$Action = "full")

Write-Host "TECNOPHONE - AUTOMATIZACION" -ForegroundColor Green
Write-Host "Accion: $Action" -ForegroundColor Cyan

function Test-System {
    Write-Host "Ejecutando tests..." -ForegroundColor Cyan
    
    # Test Docker
    try {
        $containers = docker ps --format "{{.Names}}" | Where-Object { $_ -like "*tecnophone*" }
        Write-Host "Contenedores: $($containers.Count)/3" -ForegroundColor $(if ($containers.Count -eq 3) { "Green" } else { "Red" })
    } catch {
        Write-Host "Docker: ERROR" -ForegroundColor Red
    }
    
    # Test Backend
    try {
        $health = Invoke-RestMethod -Uri "http://localhost:5000/health" -TimeoutSec 5
        Write-Host "Backend: $($health.status)" -ForegroundColor $(if ($health.status -eq "healthy") { "Green" } else { "Red" })
    } catch {
        Write-Host "Backend: ERROR" -ForegroundColor Red
    }
    
    # Test Frontend
    try {
        $frontend = Invoke-WebRequest -Uri "http://localhost:4200" -TimeoutSec 5
        Write-Host "Frontend: Status $($frontend.StatusCode)" -ForegroundColor $(if ($frontend.StatusCode -eq 200) { "Green" } else { "Red" })
    } catch {
        Write-Host "Frontend: ERROR" -ForegroundColor Red
    }
    
    # Test Database
    try {
        $data = Invoke-RestMethod -Uri "http://localhost:5000/api/Clientes/paginados?pageNumber=1&pageSize=1" -TimeoutSec 5
        Write-Host "Database: $($data.totalRecords) records" -ForegroundColor $(if ($data.totalRecords -gt 0) { "Green" } else { "Red" })
    } catch {
        Write-Host "Database: ERROR" -ForegroundColor Red
    }
}

switch ($Action.ToLower()) {
    "stop" {
        Write-Host "Deteniendo contenedores..." -ForegroundColor Yellow
        docker-compose -f docker-compose.hybrid.yml down
        Write-Host "Contenedores detenidos" -ForegroundColor Green
    }
    
    "start" {
        Write-Host "Iniciando contenedores..." -ForegroundColor Yellow
        docker-compose -f docker-compose.hybrid.yml up -d
        Start-Sleep -Seconds 30
        Test-System
    }
    
    "rebuild" {
        Write-Host "Reconstruyendo sistema..." -ForegroundColor Yellow
        docker-compose -f docker-compose.hybrid.yml down
        docker-compose -f docker-compose.hybrid.yml up --build -d
        Start-Sleep -Seconds 60
        Test-System
    }
    
    "test" {
        Test-System
    }
    
    "full" {
        Write-Host "Proceso completo..." -ForegroundColor Yellow
        docker-compose -f docker-compose.hybrid.yml down
        docker-compose -f docker-compose.hybrid.yml up --build -d
        Start-Sleep -Seconds 60
        Test-System
    }
    
    default {
        Write-Host "Uso: .\tech-simple.ps1 [full|start|stop|rebuild|test]" -ForegroundColor Yellow
    }
}

if ($Action -ne "stop") {
    Write-Host ""
    Write-Host "URLs disponibles:" -ForegroundColor Cyan
    Write-Host "  Frontend: http://localhost:4200" -ForegroundColor White
    Write-Host "  Backend:  http://localhost:5000" -ForegroundColor White
    Write-Host "  Swagger:  http://localhost:5000/swagger" -ForegroundColor White
}