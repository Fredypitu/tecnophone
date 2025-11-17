# TECNOPHONE - COMANDO ULTRA SIMPLE
param([string]$cmd = "full")

Write-Host "TECNOPHONE AUTO - $cmd" -ForegroundColor Green

switch ($cmd) {
    "stop" {
        docker-compose -f docker-compose.hybrid.yml down
        Write-Host "Detenido" -ForegroundColor Green
    }
    
    "start" {
        docker-compose -f docker-compose.hybrid.yml up -d
        Start-Sleep -Seconds 30
        Write-Host "Iniciado" -ForegroundColor Green
    }
    
    "rebuild" {
        docker-compose -f docker-compose.hybrid.yml down
        docker-compose -f docker-compose.hybrid.yml up --build -d
        Start-Sleep -Seconds 60
        Write-Host "Reconstruido" -ForegroundColor Green
    }
    
    "test" {
        # Tests rapidos
        $containers = (docker ps --format "{{.Names}}" | Where-Object { $_ -like "*tecnophone*" }).Count
        Write-Host "Contenedores: $containers/3" -ForegroundColor $(if ($containers -eq 3) { "Green" } else { "Red" })
        
        try {
            $health = Invoke-RestMethod -Uri "http://localhost:5000/health" -TimeoutSec 5
            Write-Host "Backend: $($health.status)" -ForegroundColor Green
        } catch {
            Write-Host "Backend: ERROR" -ForegroundColor Red
        }
        
        try {
            $frontend = Invoke-WebRequest -Uri "http://localhost:4200" -TimeoutSec 5
            Write-Host "Frontend: OK" -ForegroundColor Green
        } catch {
            Write-Host "Frontend: ERROR" -ForegroundColor Red
        }
        
        try {
            $data = Invoke-RestMethod -Uri "http://localhost:5000/api/Clientes/paginados?pageNumber=1&pageSize=1" -TimeoutSec 5
            Write-Host "Database: $($data.totalRecords) records" -ForegroundColor Green
        } catch {
            Write-Host "Database: ERROR" -ForegroundColor Red
        }
    }
    
    "full" {
        Write-Host "Proceso completo..." -ForegroundColor Cyan
        docker-compose -f docker-compose.hybrid.yml down
        docker-compose -f docker-compose.hybrid.yml up --build -d
        Start-Sleep -Seconds 60
        
        # Auto-test
        & $PSCommandPath "test"
    }
    
    default {
        Write-Host "Uso: .\t.ps1 [full|start|stop|rebuild|test]" -ForegroundColor Yellow
    }
}

if ($cmd -ne "stop") {
    Write-Host ""
    Write-Host "URLs:" -ForegroundColor Cyan
    Write-Host "  http://localhost:4200  (Frontend)" -ForegroundColor White
    Write-Host "  http://localhost:5000  (Backend)" -ForegroundColor White
}