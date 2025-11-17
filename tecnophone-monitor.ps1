# 🔍 TECNOPHONE - MONITOREO CONTINUO
# Monitorea el sistema en tiempo real y ejecuta acciones automáticas

param(
    [int]$IntervalSeconds = 30,
    [switch]$AutoRestart,
    [switch]$AutoFix,
    [string]$LogFile = "tecnophone-monitor.log"
)

$Global:MonitoringActive = $true
$Global:FailureCount = 0
$Global:LastHealthyTime = Get-Date

function Write-MonitorLog {
    param($Message, $Type = "Info")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logEntry = "[$timestamp] [$Type] $Message"
    
    # Mostrar en consola con colores
    switch ($Type) {
        "Success" { Write-Host $logEntry -ForegroundColor Green }
        "Error"   { Write-Host $logEntry -ForegroundColor Red }
        "Warning" { Write-Host $logEntry -ForegroundColor Yellow }
        "Info"    { Write-Host $logEntry -ForegroundColor Cyan }
    }
    
    # Guardar en archivo
    Add-Content -Path $LogFile -Value $logEntry
}

function Test-SystemHealth {
    $healthChecks = @()
    
    # Check 1: Contenedores Docker
    try {
        $containers = docker ps --format "{{.Names}}" | Where-Object { $_ -like "*tecnophone*" }
        $expectedContainers = @("tecnophone-postgres-local", "tecnophone-backend-local", "tecnophone-frontend-local")
        $containersOk = $expectedContainers | Where-Object { $containers -contains $_ }
        
        if ($containersOk.Count -eq $expectedContainers.Count) {
            $healthChecks += @{ Name = "Docker Containers"; Status = "OK"; Details = "$($containersOk.Count)/$($expectedContainers.Count) running" }
        } else {
            $healthChecks += @{ Name = "Docker Containers"; Status = "FAIL"; Details = "$($containersOk.Count)/$($expectedContainers.Count) running" }
        }
    } catch {
        $healthChecks += @{ Name = "Docker Containers"; Status = "ERROR"; Details = $_.Exception.Message }
    }
    
    # Check 2: Backend Health
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:5000/health" -TimeoutSec 5
        if ($response.status -eq "healthy") {
            $healthChecks += @{ Name = "Backend Health"; Status = "OK"; Details = "Healthy" }
        } else {
            $healthChecks += @{ Name = "Backend Health"; Status = "FAIL"; Details = $response.status }
        }
    } catch {
        $healthChecks += @{ Name = "Backend Health"; Status = "FAIL"; Details = "No response" }
    }
    
    # Check 3: Frontend
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:4200" -TimeoutSec 5
        if ($response.StatusCode -eq 200) {
            $healthChecks += @{ Name = "Frontend"; Status = "OK"; Details = "Status 200" }
        } else {
            $healthChecks += @{ Name = "Frontend"; Status = "FAIL"; Details = "Status $($response.StatusCode)" }
        }
    } catch {
        $healthChecks += @{ Name = "Frontend"; Status = "FAIL"; Details = "No response" }
    }
    
    # Check 4: Database
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:5000/api/Clientes/paginados?pageNumber=1&pageSize=1" -TimeoutSec 5
        if ($response.totalRecords -gt 0) {
            $healthChecks += @{ Name = "Database"; Status = "OK"; Details = "$($response.totalRecords) records" }
        } else {
            $healthChecks += @{ Name = "Database"; Status = "FAIL"; Details = "No data" }
        }
    } catch {
        $healthChecks += @{ Name = "Database"; Status = "FAIL"; Details = "No response" }
    }
    
    return $healthChecks
}

function Start-AutoFix {
    param($FailedChecks)
    
    Write-MonitorLog "Iniciando auto-reparación..." "Warning"
    
    # Si hay problemas con contenedores, reiniciar Docker
    $dockerIssues = $FailedChecks | Where-Object { $_.Name -eq "Docker Containers" }
    if ($dockerIssues) {
        Write-MonitorLog "Reiniciando contenedores Docker..." "Warning"
        try {
            docker-compose -f docker-compose.hybrid.yml down 2>$null
            Start-Sleep -Seconds 5
            docker-compose -f docker-compose.hybrid.yml up -d 2>$null
            Write-MonitorLog "Contenedores reiniciados" "Success"
            Start-Sleep -Seconds 30 # Esperar que se inicialicen
        } catch {
            Write-MonitorLog "Error reiniciando contenedores: $($_.Exception.Message)" "Error"
        }
    }
    
    # Si hay problemas con backend/frontend, esperar un poco más
    $serviceIssues = $FailedChecks | Where-Object { $_.Name -in @("Backend Health", "Frontend") }
    if ($serviceIssues -and !$dockerIssues) {
        Write-MonitorLog "Esperando recuperación de servicios..." "Warning"
        Start-Sleep -Seconds 15
    }
}

function Show-MonitorStatus {
    param($HealthChecks)
    
    Clear-Host
    Write-Host "🔍 TECNOPHONE - MONITOR EN TIEMPO REAL" -ForegroundColor Green
    Write-Host "=====================================" -ForegroundColor Green
    Write-Host "Intervalo: $IntervalSeconds segundos" -ForegroundColor Cyan
    Write-Host "Última verificación: $(Get-Date -Format 'HH:mm:ss')" -ForegroundColor Cyan
    Write-Host "Fallos consecutivos: $Global:FailureCount" -ForegroundColor $(if ($Global:FailureCount -gt 0) { "Red" } else { "Green" })
    Write-Host "Última vez saludable: $($Global:LastHealthyTime.ToString('HH:mm:ss'))" -ForegroundColor Cyan
    Write-Host ""
    
    # Mostrar estado de cada componente
    foreach ($check in $HealthChecks) {
        $color = switch ($check.Status) {
            "OK" { "Green" }
            "FAIL" { "Red" }
            "ERROR" { "Yellow" }
        }
        $icon = switch ($check.Status) {
            "OK" { "✅" }
            "FAIL" { "❌" }
            "ERROR" { "⚠️" }
        }
        Write-Host "$icon $($check.Name): $($check.Details)" -ForegroundColor $color
    }
    
    Write-Host ""
    Write-Host "Presiona Ctrl+C para detener el monitoreo" -ForegroundColor Yellow
    Write-Host "Log guardado en: $LogFile" -ForegroundColor Gray
}

# Función principal de monitoreo
function Start-Monitoring {
    Write-MonitorLog "Iniciando monitoreo de Tecnophone" "Info"
    Write-MonitorLog "Intervalo: $IntervalSeconds segundos" "Info"
    Write-MonitorLog "Auto-restart: $AutoRestart" "Info"
    Write-MonitorLog "Auto-fix: $AutoFix" "Info"
    
    try {
        while ($Global:MonitoringActive) {
            $healthChecks = Test-SystemHealth
            $failedChecks = $healthChecks | Where-Object { $_.Status -ne "OK" }
            
            if ($failedChecks.Count -eq 0) {
                # Sistema saludable
                if ($Global:FailureCount -gt 0) {
                    Write-MonitorLog "Sistema recuperado después de $Global:FailureCount fallos" "Success"
                }
                $Global:FailureCount = 0
                $Global:LastHealthyTime = Get-Date
            } else {
                # Sistema con problemas
                $Global:FailureCount++
                Write-MonitorLog "Problemas detectados (fallo #$Global:FailureCount):" "Error"
                foreach ($failed in $failedChecks) {
                    Write-MonitorLog "  - $($failed.Name): $($failed.Details)" "Error"
                }
                
                # Auto-reparación si está habilitada
                if ($AutoFix -and $Global:FailureCount -ge 2) {
                    Start-AutoFix $failedChecks
                }
                
                # Auto-restart si está habilitado y hay muchos fallos
                if ($AutoRestart -and $Global:FailureCount -ge 5) {
                    Write-MonitorLog "Ejecutando restart completo debido a fallos persistentes" "Warning"
                    & ".\tecnophone-auto.ps1" "rebuild"
                    $Global:FailureCount = 0
                }
            }
            
            # Mostrar estado actual
            Show-MonitorStatus $healthChecks
            
            # Esperar antes del siguiente check
            Start-Sleep -Seconds $IntervalSeconds
        }
    } catch {
        Write-MonitorLog "Error en monitoreo: $($_.Exception.Message)" "Error"
    } finally {
        Write-MonitorLog "Monitoreo detenido" "Info"
    }
}

# Manejo de Ctrl+C
$null = Register-EngineEvent -SourceIdentifier PowerShell.Exiting -Action {
    $Global:MonitoringActive = $false
    Write-Host "`nDeteniendo monitoreo..." -ForegroundColor Yellow
}

# Iniciar monitoreo
Write-Host "🔍 Iniciando monitoreo de Tecnophone..." -ForegroundColor Green
Write-Host "Presiona Ctrl+C para detener" -ForegroundColor Yellow
Start-Sleep -Seconds 2

Start-Monitoring