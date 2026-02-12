# ============================================
# TECNOPHONE - Script Unificado de Inicio
# Levanta Frontend, Backend y Base de Datos
# ============================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  TECNOPHONE - Sistema Completo" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar Docker
Write-Host "Verificando Docker..." -ForegroundColor Cyan
try {
    docker info | Out-Null
    Write-Host "OK: Docker esta corriendo" -ForegroundColor Green
} catch {
    Write-Host "ERROR: Docker no esta corriendo. Inicia Docker Desktop." -ForegroundColor Red
    Read-Host "Presiona Enter para salir"
    exit 1
}
Write-Host ""

# Detener contenedores existentes
Write-Host "Deteniendo contenedores existentes..." -ForegroundColor Yellow
docker-compose -f docker-compose.unified.yml down 2>$null
Write-Host "OK: Contenedores detenidos" -ForegroundColor Green
Write-Host ""

# Construir y levantar
Write-Host "Construyendo imagenes..." -ForegroundColor Cyan
docker-compose -f docker-compose.unified.yml build

if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Error al construir las imagenes" -ForegroundColor Red
    Read-Host "Presiona Enter para salir"
    exit 1
}
Write-Host "OK: Imagenes construidas" -ForegroundColor Green
Write-Host ""

Write-Host "Levantando servicios..." -ForegroundColor Cyan
docker-compose -f docker-compose.unified.yml up -d

if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Error al levantar los contenedores" -ForegroundColor Red
    Read-Host "Presiona Enter para salir"
    exit 1
}
Write-Host "OK: Servicios levantados" -ForegroundColor Green
Write-Host ""

# Esperar servicios
Write-Host "Esperando que los servicios esten listos..." -ForegroundColor Cyan
Start-Sleep -Seconds 10

# Verificar PostgreSQL
Write-Host "Verificando PostgreSQL..." -ForegroundColor Cyan
$maxAttempts = 15
$dbReady = $false
for ($i = 1; $i -le $maxAttempts; $i++) {
    try {
        $result = docker exec tecnophone-postgres pg_isready -U postgres 2>&1
        if ($LASTEXITCODE -eq 0) {
            $dbReady = $true
            break
        }
    } catch {
        Write-Host "   Intento $i/$maxAttempts..." -ForegroundColor Gray
        Start-Sleep -Seconds 2
    }
}

if ($dbReady) {
    Write-Host "OK: PostgreSQL esta listo" -ForegroundColor Green
} else {
    Write-Host "ADVERTENCIA: PostgreSQL tardo en responder" -ForegroundColor Yellow
}
Write-Host ""

# Verificar Backend
Write-Host "Verificando Backend..." -ForegroundColor Cyan
Start-Sleep -Seconds 5
$backendReady = $false
for ($i = 1; $i -le 15; $i++) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:5000/health" -TimeoutSec 2 -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $backendReady = $true
            break
        }
    } catch {
        Write-Host "   Intento $i/15..." -ForegroundColor Gray
        Start-Sleep -Seconds 2
    }
}

if ($backendReady) {
    Write-Host "OK: Backend esta respondiendo" -ForegroundColor Green
} else {
    Write-Host "ADVERTENCIA: Backend tardo en responder" -ForegroundColor Yellow
}
Write-Host ""

# Verificar Frontend
Write-Host "Verificando Frontend..." -ForegroundColor Cyan
Start-Sleep -Seconds 5
$frontendReady = $false
for ($i = 1; $i -le 15; $i++) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:4200" -TimeoutSec 2 -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $frontendReady = $true
            break
        }
    } catch {
        Write-Host "   Intento $i/15..." -ForegroundColor Gray
        Start-Sleep -Seconds 2
    }
}

if ($frontendReady) {
    Write-Host "OK: Frontend esta respondiendo" -ForegroundColor Green
} else {
    Write-Host "ADVERTENCIA: Frontend tardo en responder" -ForegroundColor Yellow
}
Write-Host ""

# Estado de contenedores
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ESTADO DE LOS SERVICIOS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
docker-compose -f docker-compose.unified.yml ps
Write-Host ""

# Informacion de acceso
Write-Host "========================================" -ForegroundColor Green
Write-Host "  SISTEMA INICIADO" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "URLs de acceso:" -ForegroundColor Cyan
Write-Host "   Frontend:  http://localhost:4200" -ForegroundColor White
Write-Host "   Backend:   http://localhost:5000" -ForegroundColor White
Write-Host "   Swagger:   http://localhost:5000/swagger" -ForegroundColor White
Write-Host ""
Write-Host "Base de Datos PostgreSQL:" -ForegroundColor Cyan
Write-Host "   Host:      localhost:5432" -ForegroundColor White
Write-Host "   Database:  tecnophone_dev" -ForegroundColor White
Write-Host "   Usuario:   postgres" -ForegroundColor White
Write-Host "   Password:  postgres123" -ForegroundColor White
Write-Host ""
Write-Host "Comandos utiles:" -ForegroundColor Cyan
Write-Host "   Ver logs:     docker-compose -f docker-compose.unified.yml logs -f" -ForegroundColor White
Write-Host "   Detener:      docker-compose -f docker-compose.unified.yml down" -ForegroundColor White
Write-Host "   Reiniciar:    docker-compose -f docker-compose.unified.yml restart" -ForegroundColor White
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Preguntar si ver logs
Write-Host "Deseas ver los logs en tiempo real? (s/n)" -ForegroundColor Cyan
$viewLogs = Read-Host
if ($viewLogs -eq "s" -or $viewLogs -eq "S") {
    Write-Host ""
    Write-Host "Mostrando logs (Ctrl+C para salir)..." -ForegroundColor Yellow
    Write-Host ""
    docker-compose -f docker-compose.unified.yml logs -f
}
