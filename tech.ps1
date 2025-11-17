# 🚀 TECNOPHONE - COMANDO ÚNICO AUTOMATIZADO
param(
    [string]$Action = "full"
)

function Write-Status {
    param($Message, $Type = "Info")
    $timestamp = Get-Date -Format "HH:mm:ss"
    switch ($Type) {
        "Success" { Write-Host "[$timestamp] ✅ $Message" -ForegroundColor Green }
        "Error"   { Write-Host "[$timestamp] ❌ $Message" -ForegroundColor Red }
        "Warning" { Write-Host "[$timestamp] ⚠️  $Message" -ForegroundColor Yellow }
        "Info"    { Write-Host "[$timestamp] ℹ️  $Message" -ForegroundColor Cyan }
    }
}

function Test-TecnophoneSystem {
    Write-Status "Ejecutando tests del sistema..." "Info"
    
    $results = @()
    
    # Test 1: Contenedores Docker
    try {
        $containers = docker ps --format "{{.Names}}" | Where-Object { $_ -like "*tecnophone*" }
        $expected = 3
        if ($containers.Count -eq $expected) {
            Write-Status "Docker Containers: $($containers.Count)/$expected OK" "Success"
            $results += "PASS"
        } else {
            Write-Status "Docker Containers: $($containers.Count)/$expected FAIL" "Error"
            $results += "FAIL"
        }
    } catch {
        Write-Status "Docker Containers: ERROR" "Error"
        $results += "ERROR"
    }
    
    # Test 2: Backend Health
    try {
        $health = Invoke-RestMethod -Uri "http://localhost:5000/health" -TimeoutSec 10
        if ($health.status -eq "healthy") {
            Write-Status "Backend Health: OK" "Success"
            $results += "PASS"
        } else {
            Write-Status "Backend Health: FAIL" "Error"
            $results += "FAIL"
        }
    } catch {
        Write-Status "Backend Health: ERROR" "Error"
        $results += "ERROR"
    }
    
    # Test 3: Frontend
    try {
        $frontend = Invoke-WebRequest -Uri "http://localhost:4200" -TimeoutSec 10
        if ($frontend.StatusCode -eq 200) {
            Write-Status "Frontend: OK" "Success"
            $results += "PASS"
        } else {
            Write-Status "Frontend: FAIL" "Error"
            $results += "FAIL"
        }
    } catch {
        Write-Status "Frontend: ERROR" "Error"
        $results += "ERROR"
    }
    
    # Test 4: Database
    try {
        $clientesUrl = "http://localhost:5000/api/Clientes/paginados?pageNumber=1`&pageSize=1"
        $data = Invoke-RestMethod -Uri $clientesUrl -TimeoutSec 10
        if ($data.totalRecords -gt 0) {
            Write-Status "Database: $($data.totalRecords) records OK" "Success"
            $results += "PASS"
        } else {
            Write-Status "Database: No data FAIL" "Error"
            $results += "FAIL"
        }
    } catch {
        Write-Status "Database: ERROR" "Error"
        $results += "ERROR"
    }
    
    # Test 5: Auth Endpoint
    try {
        Invoke-WebRequest -Uri "http://localhost:5000/api/Auth/validate" -Method POST -ContentType "application/json" -Body '{}' -TimeoutSec 5 -ErrorAction Stop
        Write-Status "Auth Endpoint: Unexpected success FAIL" "Error"
        $results += "FAIL"
    } catch {
        if ($_.Exception.Response.StatusCode -eq 400) {
            Write-Status "Auth Endpoint: Correctly rejects bad requests OK" "Success"
            $results += "PASS"
        } else {
            Write-Status "Auth Endpoint: Wrong error code FAIL" "Error"
            $results += "FAIL"
        }
    }
    
    return $results
}

function Start-TecnophoneDocker {
    param($BuildType = "start")
    
    Write-Status "Gestionando contenedores Docker..." "Info"
    
    if ($BuildType -eq "rebuild") {
        Write-Status "Deteniendo contenedores existentes..." "Info"
        docker-compose -f docker-compose.hybrid.yml down 2>$null
        
        Write-Status "Reconstruyendo imágenes..." "Info"
        docker-compose -f docker-compose.hybrid.yml up --build -d
        
        Write-Status "Esperando que los servicios estén listos..." "Info"
        Start-Sleep -Seconds 60
    } else {
        Write-Status "Iniciando contenedores..." "Info"
        docker-compose -f docker-compose.hybrid.yml up -d 2>$null
        Start-Sleep -Seconds 30
    }
}

function Show-TecnophoneStatus {
    Write-Host "`n🔗 URLS DISPONIBLES:" -ForegroundColor Cyan
    Write-Host "  Frontend: http://localhost:4200" -ForegroundColor White
    Write-Host "  Backend:  http://localhost:5000" -ForegroundColor White
    Write-Host "  Swagger:  http://localhost:5000/swagger" -ForegroundColor White
    Write-Host "  Health:   http://localhost:5000/health" -ForegroundColor White
    
    Write-Host "`n📊 CONTENEDORES:" -ForegroundColor Cyan
    try {
        docker ps --format "table {{.Names}}\t{{.Status}}" | Select-String "tecnophone"
    } catch {
        Write-Host "  Docker no disponible" -ForegroundColor Red
    }
}

# Función principal
function Start-TecnophoneAuto {
    $startTime = Get-Date
    
    Write-Host "🚀 TECNOPHONE - AUTOMATIZACIÓN" -ForegroundColor Green
    Write-Host "==============================" -ForegroundColor Green
    Write-Host "Acción: $Action" -ForegroundColor Cyan
    Write-Host "Inicio: $($startTime.ToString('HH:mm:ss'))" -ForegroundColor Cyan
    Write-Host ""
    
    switch ($Action.ToLower()) {
        "stop" {
            Write-Status "Deteniendo contenedores..." "Info"
            docker-compose -f docker-compose.hybrid.yml down
            Write-Status "Contenedores detenidos" "Success"
            return
        }
        
        "start" {
            Start-TecnophoneDocker "start"
        }
        
        "rebuild" {
            Start-TecnophoneDocker "rebuild"
        }
        
        "test" {
            # Solo tests, no Docker
        }
        
        "full" {
            Start-TecnophoneDocker "rebuild"
        }
        
        "quick" {
            Start-TecnophoneDocker "start"
        }
        
        default {
            Write-Host "Acciones disponibles: full, start, stop, rebuild, test, quick" -ForegroundColor Yellow
            return
        }
    }
    
    # Ejecutar tests si no es solo stop
    if ($Action -ne "stop") {
        Write-Status "Ejecutando validaciones..." "Info"
        $testResults = Test-TecnophoneSystem
        
        $passed = ($testResults | Where-Object { $_ -eq "PASS" }).Count
        $total = $testResults.Count
        
        Write-Host "`n📊 RESULTADOS:" -ForegroundColor Cyan
        Write-Host "Tests pasados: $passed/$total" -ForegroundColor $(if ($passed -eq $total) { "Green" } else { "Yellow" })
        
        if ($passed -eq $total) {
            Write-Host "🎉 ¡SISTEMA COMPLETAMENTE FUNCIONAL!" -ForegroundColor Green
        } else {
            Write-Host "⚠️  Sistema con algunos problemas" -ForegroundColor Yellow
        }
        
        Show-TecnophoneStatus
    }
    
    $endTime = Get-Date
    $duration = $endTime - $startTime
    Write-Host "`nDuración total: $($duration.ToString('mm\:ss'))" -ForegroundColor Cyan
}

# Ejecutar
Start-TecnophoneAuto