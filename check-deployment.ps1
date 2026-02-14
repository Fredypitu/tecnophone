# Script para verificar el estado del despliegue
# Uso: .\check-deployment.ps1

param(
    [string]$BackendUrl = "",
    [string]$FrontendUrl = "https://tecnophone-d871f.web.app"
)

Write-Host "🔍 Verificando Despliegue..." -ForegroundColor Cyan
Write-Host ""

# Función para verificar URL
function Test-Url {
    param([string]$Url, [string]$Name)
    
    Write-Host "Verificando $Name..." -ForegroundColor Yellow
    Write-Host "URL: $Url" -ForegroundColor Gray
    
    try {
        $response = Invoke-WebRequest -Uri $Url -Method Get -TimeoutSec 10 -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            Write-Host "$Name está funcionando" -ForegroundColor Green
            return $true
        } else {
            Write-Host "$Name respondió con código: $($response.StatusCode)" -ForegroundColor Yellow
            return $false
        }
    } catch {
        Write-Host "$Name no responde: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

# Verificar Frontend
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
$frontendOk = Test-Url -Url $FrontendUrl -Name "Frontend"
Write-Host ""

# Verificar Backend si se proporcionó URL
if ($BackendUrl) {
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
    
    # Health Check
    $healthUrl = "$BackendUrl/health"
    $healthOk = Test-Url -Url $healthUrl -Name "Backend Health"
    Write-Host ""
    
    # Swagger
    $swaggerUrl = "$BackendUrl/swagger"
    $swaggerOk = Test-Url -Url $swaggerUrl -Name "Backend Swagger"
    Write-Host ""
    
    # API Test
    $apiUrl = "$BackendUrl/api/Clientes/paginados?pageNumber=1&pageSize=1"
    Write-Host "Verificando API..." -ForegroundColor Yellow
    Write-Host "URL: $apiUrl" -ForegroundColor Gray
    try {
        $response = Invoke-WebRequest -Uri $apiUrl -Method Get -TimeoutSec 10 -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            Write-Host "API está funcionando" -ForegroundColor Green
            $apiOk = $true
        } else {
            Write-Host "API respondió con código: $($response.StatusCode)" -ForegroundColor Yellow
            $apiOk = $false
        }
    } catch {
        Write-Host "API no responde: $($_.Exception.Message)" -ForegroundColor Red
        $apiOk = $false
    }
    Write-Host ""
} else {
    Write-Host "No se proporcionó URL del backend" -ForegroundColor Yellow
    Write-Host "Uso: .\check-deployment.ps1 -BackendUrl 'https://tu-backend.railway.app'" -ForegroundColor Gray
    Write-Host ""
    $healthOk = $false
    $swaggerOk = $false
    $apiOk = $false
}

# Resumen
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "RESUMEN" -ForegroundColor Cyan
Write-Host ""

$checks = @(
    @{ Name = "Frontend"; Status = $frontendOk },
    @{ Name = "Backend Health"; Status = $healthOk },
    @{ Name = "Backend Swagger"; Status = $swaggerOk },
    @{ Name = "Backend API"; Status = $apiOk }
)

foreach ($check in $checks) {
    $icon = if ($check.Status) { "Ok" } else { "Error" }
    $color = if ($check.Status) { "Green" } else { "Red" }
    Write-Host "$icon $($check.Name)" -ForegroundColor $color
}

Write-Host ""

$allOk = $frontendOk -and ($BackendUrl -eq "" -or ($healthOk -and $swaggerOk -and $apiOk))

if ($allOk) {
    Write-Host "¡Todo está funcionando correctamente!" -ForegroundColor Green
} else {
    Write-Host "Algunos servicios tienen problemas" -ForegroundColor Yellow
    Write-Host "Revisa los logs en Railway/Firebase para más detalles" -ForegroundColor Gray
}

Write-Host ""
