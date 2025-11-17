# 🚀 TECNOPHONE - AUTOMATIZACIÓN COMPLETA
# Este script maneja todo automáticamente: Docker, tests, validaciones y diagnósticos

param(
    [string]$Action = "full",
    [switch]$Verbose,
    [switch]$SkipBuild,
    [switch]$SkipTests
)

# Configuración
$ErrorActionPreference = "Continue"
$Global:TestResults = @()
$Global:StartTime = Get-Date

# Función para logging con colores
function Write-Log {
    param($Message, $Type = "Info")
    $timestamp = Get-Date -Format "HH:mm:ss"
    switch ($Type) {
        "Success" { Write-Host "[$timestamp] ✅ $Message" -ForegroundColor Green }
        "Error"   { Write-Host "[$timestamp] ❌ $Message" -ForegroundColor Red }
        "Warning" { Write-Host "[$timestamp] ⚠️  $Message" -ForegroundColor Yellow }
        "Info"    { Write-Host "[$timestamp] ℹ️  $Message" -ForegroundColor Cyan }
        "Step"    { Write-Host "[$timestamp] 🔄 $Message" -ForegroundColor Magenta }
    }
}

# Función para ejecutar tests con resultado
function Test-Component {
    param($Name, $TestScript, $ExpectedResult = $true)
    
    Write-Log "Testing $Name..." "Step"
    
    try {
        $result = & $TestScript
        $success = if ($ExpectedResult -is [bool]) { $result -eq $ExpectedResult } else { $result -match $ExpectedResult }
        
        if ($success) {
            Write-Log "$Name: PASS" "Success"
            $Global:TestResults += @{ Name = $Name; Status = "PASS"; Details = $result }
        } else {
            Write-Log "$Name: FAIL - $result" "Error"
            $Global:TestResults += @{ Name = $Name; Status = "FAIL"; Details = $result }
        }
        
        return $success
    } catch {
        Write-Log "$Name: ERROR - $($_.Exception.Message)" "Error"
        $Global:TestResults += @{ Name = $Name; Status = "ERROR"; Details = $_.Exception.Message }
        return $false
    }
}

# Función para gestión de Docker
function Manage-Docker {
    param($Action)
    
    switch ($Action) {
        "stop" {
            Write-Log "Deteniendo contenedores..." "Step"
            docker-compose -f docker-compose.hybrid.yml down 2>$null
        }
        "start" {
            Write-Log "Iniciando contenedores..." "Step"
            docker-compose -f docker-compose.hybrid.yml up -d 2>$null
        }
        "rebuild" {
            Write-Log "Reconstruyendo imágenes..." "Step"
            docker-compose -f docker-compose.hybrid.yml down 2>$null
            docker-compose -f docker-compose.hybrid.yml up --build -d
        }
        "status" {
            return docker ps --format "{{.Names}}" | Where-Object { $_ -like "*tecnophone*" }
        }
    }
}

# Tests específicos
function Test-DockerContainers {
    $containers = Manage-Docker "status"
    $expected = @("tecnophone-postgres-local", "tecnophone-backend-local", "tecnophone-frontend-local")
    $running = $expected | Where-Object { $containers -contains $_ }
    return $running.Count -eq $expected.Count
}

function Test-BackendHealth {
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:5000/health" -TimeoutSec 10
        return $response.status -eq "healthy"
    } catch {
        return $false
    }
}

function Test-FrontendAvailable {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:4200" -TimeoutSec 10
        return $response.StatusCode -eq 200
    } catch {
        return $false
    }
}

function Test-DatabaseData {
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:5000/api/Clientes/paginados?pageNumber=1&pageSize=1" -TimeoutSec 10
        return $response.totalRecords -gt 0
    } catch {
        return $false
    }
}

function Test-AuthEndpoint {
    try {
        Invoke-WebRequest -Uri "http://localhost:5000/api/Auth/validate" -Method POST -ContentType "application/json" -Body '{}' -TimeoutSec 5 -ErrorAction Stop
        return $false # No debería llegar aquí
    } catch {
        return $_.Exception.Response.StatusCode -eq 400 # Esperamos BadRequest
    }
}

function Test-SwaggerUI {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:5000/swagger" -TimeoutSec 10
        return $response.StatusCode -eq 200
    } catch {
        return $false
    }
}

# Función principal de automatización
function Start-AutomatedProcess {
    Write-Host "🚀 TECNOPHONE - AUTOMATIZACIÓN COMPLETA" -ForegroundColor Green
    Write-Host "=======================================" -ForegroundColor Green
    Write-Host "Acción: $Action" -ForegroundColor Cyan
    Write-Host "Inicio: $($Global:StartTime.ToString('yyyy-MM-dd HH:mm:ss'))" -ForegroundColor Cyan
    Write-Host ""

    # Paso 1: Gestión de Docker
    if (!$SkipBuild) {
        Write-Log "PASO 1: Gestión de Docker" "Step"
        
        if ($Action -eq "rebuild" -or $Action -eq "full") {
            Manage-Docker "rebuild"
            Write-Log "Esperando que los servicios estén listos..." "Info"
            Start-Sleep -Seconds 60
        } elseif ($Action -eq "start") {
            Manage-Docker "start"
            Start-Sleep -Seconds 30
        }
    }

    # Paso 2: Tests de Infraestructura
    if (!$SkipTests) {
        Write-Log "PASO 2: Tests de Infraestructura" "Step"
        
        Test-Component "Docker Containers" { Test-DockerContainers }
        Test-Component "Backend Health" { Test-BackendHealth }
        Test-Component "Frontend Available" { Test-FrontendAvailable }
        Test-Component "Database Data" { Test-DatabaseData }
        Test-Component "Auth Endpoint" { Test-AuthEndpoint }
        Test-Component "Swagger UI" { Test-SwaggerUI }
    }

    # Paso 3: Diagnósticos Avanzados
    Write-Log "PASO 3: Diagnósticos Avanzados" "Step"
    
    # Verificar logs de errores
    $backendLogs = docker logs tecnophone-backend-local --tail 10 2>$null | Select-String -Pattern "error|exception|fail" -CaseSensitive:$false
    if ($backendLogs) {
        Write-Log "Errores encontrados en backend logs" "Warning"
        if ($Verbose) {
            $backendLogs | ForEach-Object { Write-Log $_ "Warning" }
        }
    }

    # Verificar puertos
    $ports = @(5000, 4200, 5432)
    foreach ($port in $ports) {
        $connection = Test-NetConnection -ComputerName localhost -Port $port -WarningAction SilentlyContinue
        if ($connection.TcpTestSucceeded) {
            Write-Log "Puerto $port: ABIERTO" "Success"
        } else {
            Write-Log "Puerto $port: CERRADO" "Error"
        }
    }

    # Paso 4: Reporte Final
    Write-Log "PASO 4: Generando Reporte Final" "Step"
    Generate-Report
}

# Función para generar reporte
function Generate-Report {
    $endTime = Get-Date
    $duration = $endTime - $Global:StartTime
    
    Write-Host "`n📊 REPORTE FINAL" -ForegroundColor Green
    Write-Host "===============" -ForegroundColor Green
    
    # Estadísticas
    $passed = ($Global:TestResults | Where-Object { $_.Status -eq "PASS" }).Count
    $failed = ($Global:TestResults | Where-Object { $_.Status -eq "FAIL" }).Count
    $errors = ($Global:TestResults | Where-Object { $_.Status -eq "ERROR" }).Count
    $total = $Global:TestResults.Count
    
    Write-Host "Duración: $($duration.ToString('mm\:ss'))" -ForegroundColor Cyan
    Write-Host "Tests ejecutados: $total" -ForegroundColor Cyan
    Write-Host "✅ Pasaron: $passed" -ForegroundColor Green
    Write-Host "❌ Fallaron: $failed" -ForegroundColor Red
    Write-Host "⚠️  Errores: $errors" -ForegroundColor Yellow
    
    # Detalles de tests
    if ($Global:TestResults.Count -gt 0) {
        Write-Host "`nDetalle de Tests:" -ForegroundColor Cyan
        foreach ($test in $Global:TestResults) {
            $color = switch ($test.Status) {
                "PASS" { "Green" }
                "FAIL" { "Red" }
                "ERROR" { "Yellow" }
            }
            Write-Host "  $($test.Status): $($test.Name)" -ForegroundColor $color
        }
    }
    
    # URLs disponibles
    Write-Host "`n🔗 URLs Disponibles:" -ForegroundColor Cyan
    Write-Host "  Frontend: http://localhost:4200" -ForegroundColor White
    Write-Host "  Backend:  http://localhost:5000" -ForegroundColor White
    Write-Host "  Swagger:  http://localhost:5000/swagger" -ForegroundColor White
    Write-Host "  Health:   http://localhost:5000/health" -ForegroundColor White
    
    # Estado general
    $overallSuccess = $failed -eq 0 -and $errors -eq 0
    if ($overallSuccess) {
        Write-Host "`n🎉 ¡SISTEMA COMPLETAMENTE FUNCIONAL!" -ForegroundColor Green
    } else {
        Write-Host "`n⚠️  Sistema con problemas detectados" -ForegroundColor Yellow
    }
    
    # Guardar reporte en archivo
    $reportFile = "tecnophone-report-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
    $reportData = @{
        Timestamp = $endTime.ToString('yyyy-MM-dd HH:mm:ss')
        Duration = $duration.ToString()
        Action = $Action
        TestResults = $Global:TestResults
        Summary = @{
            Total = $total
            Passed = $passed
            Failed = $failed
            Errors = $errors
            Success = $overallSuccess
        }
    }
    
    $reportData | ConvertTo-Json -Depth 3 | Out-File -FilePath $reportFile -Encoding UTF8
    Write-Log "Reporte guardado en: $reportFile" "Info"
}

# Función de ayuda
function Show-Help {
    Write-Host "🚀 TECNOPHONE - AUTOMATIZACIÓN COMPLETA" -ForegroundColor Green
    Write-Host ""
    Write-Host "USO:" -ForegroundColor Cyan
    Write-Host "  .\tecnophone-auto.ps1 [ACCIÓN] [OPCIONES]" -ForegroundColor White
    Write-Host ""
    Write-Host "ACCIONES:" -ForegroundColor Cyan
    Write-Host "  full     - Proceso completo (rebuild + tests + diagnósticos)" -ForegroundColor White
    Write-Host "  rebuild  - Solo rebuild de Docker" -ForegroundColor White
    Write-Host "  start    - Solo iniciar contenedores" -ForegroundColor White
    Write-Host "  test     - Solo ejecutar tests" -ForegroundColor White
    Write-Host "  stop     - Detener contenedores" -ForegroundColor White
    Write-Host ""
    Write-Host "OPCIONES:" -ForegroundColor Cyan
    Write-Host "  -Verbose    - Mostrar información detallada" -ForegroundColor White
    Write-Host "  -SkipBuild  - Omitir construcción de Docker" -ForegroundColor White
    Write-Host "  -SkipTests  - Omitir ejecución de tests" -ForegroundColor White
    Write-Host ""
    Write-Host "EJEMPLOS:" -ForegroundColor Cyan
    Write-Host "  .\tecnophone-auto.ps1                    # Proceso completo" -ForegroundColor White
    Write-Host "  .\tecnophone-auto.ps1 test               # Solo tests" -ForegroundColor White
    Write-Host "  .\tecnophone-auto.ps1 full -Verbose      # Completo con detalles" -ForegroundColor White
    Write-Host "  .\tecnophone-auto.ps1 rebuild            # Solo rebuild" -ForegroundColor White
}

# Ejecución principal
switch ($Action.ToLower()) {
    "help" { Show-Help }
    "stop" { 
        Manage-Docker "stop"
        Write-Log "Contenedores detenidos" "Success"
    }
    "test" {
        $Action = "test"
        Start-AutomatedProcess
    }
    "rebuild" {
        $Action = "rebuild"
        Start-AutomatedProcess
    }
    "start" {
        $Action = "start"
        Start-AutomatedProcess
    }
    "full" {
        $Action = "full"
        Start-AutomatedProcess
    }
    default {
        Start-AutomatedProcess
    }
}