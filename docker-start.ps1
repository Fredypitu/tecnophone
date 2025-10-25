# ============================================
# SCRIPT AUTOMATIZADO PARA LEVANTAR DOCKER
# Sistema de Gestion de Reparaciones - Tecnophone
# ============================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  TECNOPHONE - Docker Startup Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Funcion para verificar si Docker esta corriendo
function Test-DockerRunning {
    try {
        docker info | Out-Null
        return $true
    }
    catch {
        return $false
    }
}

# Verificar si Docker esta corriendo
Write-Host "Verificando Docker..." -ForegroundColor Cyan
if (-not (Test-DockerRunning)) {
    Write-Host "ERROR: Docker no esta corriendo. Por favor, inicia Docker Desktop." -ForegroundColor Red
    Write-Host "Presiona cualquier tecla para salir..." -ForegroundColor Gray
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}
Write-Host "OK: Docker esta corriendo" -ForegroundColor Green
Write-Host ""

# Preguntar modo de ejecucion
Write-Host "Selecciona el modo de ejecucion:" -ForegroundColor Cyan
Write-Host "   1. Produccion (optimizado, sin hot-reload)" -ForegroundColor White
Write-Host "   2. Desarrollo (con hot-reload y volumenes)" -ForegroundColor White
Write-Host ""
$mode = Read-Host "Ingresa tu opcion (1 o 2)"

$composeFile = if ($mode -eq "2") { "docker-compose.dev.yml" } else { "docker-compose.yml" }
$envName = if ($mode -eq "2") { "Desarrollo" } else { "Produccion" }

Write-Host ""
Write-Host "Iniciando en modo: $envName" -ForegroundColor Cyan
Write-Host ""

# Detener contenedores existentes
Write-Host "Deteniendo contenedores existentes..." -ForegroundColor Yellow
docker-compose -f $composeFile down 2>$null
Write-Host "OK: Contenedores detenidos" -ForegroundColor Green
Write-Host ""

# Limpiar recursos no utilizados (opcional)
Write-Host "Deseas limpiar recursos de Docker no utilizados? (s/n)" -ForegroundColor Cyan
$clean = Read-Host
if ($clean -eq "s" -or $clean -eq "S") {
    Write-Host "Limpiando..." -ForegroundColor Yellow
    docker system prune -f
    Write-Host "OK: Limpieza completada" -ForegroundColor Green
}
Write-Host ""

# Construir imagenes
Write-Host "Construyendo imagenes Docker..." -ForegroundColor Cyan
docker-compose -f $composeFile build --no-cache

if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Error al construir las imagenes" -ForegroundColor Red
    Write-Host "Presiona cualquier tecla para salir..." -ForegroundColor Gray
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}
Write-Host "OK: Imagenes construidas exitosamente" -ForegroundColor Green
Write-Host ""

# Levantar contenedores
Write-Host "Levantando contenedores..." -ForegroundColor Cyan
docker-compose -f $composeFile up -d

if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Error al levantar los contenedores" -ForegroundColor Red
    Write-Host "Presiona cualquier tecla para salir..." -ForegroundColor Gray
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}
Write-Host "OK: Contenedores levantados" -ForegroundColor Green
Write-Host ""

# Esperar a que los servicios esten listos
Write-Host "Esperando a que los servicios esten listos..." -ForegroundColor Cyan
Write-Host ""

Start-Sleep -Seconds 5

# Verificar SQL Server
$sqlContainer = if ($mode -eq "2") { "tecnophone-sqlserver-dev" } else { "tecnophone-sqlserver" }
Write-Host "Verificando SQL Server..." -ForegroundColor Cyan
Start-Sleep -Seconds 15

# Verificar que SQL Server este respondiendo
$maxSqlAttempts = 20
$sqlReady = $false
for ($i = 1; $i -le $maxSqlAttempts; $i++) {
    try {
        $result = docker exec $sqlContainer /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "YourStrong@Passw0rd" -C -Q "SELECT 1" 2>&1
        if ($LASTEXITCODE -eq 0) {
            $sqlReady = $true
            break
        }
    }
    catch {
        Write-Host "   Intento $i/$maxSqlAttempts - Esperando SQL Server..." -ForegroundColor Gray
        Start-Sleep -Seconds 3
    }
}

if ($sqlReady) {
    Write-Host "OK: SQL Server esta respondiendo" -ForegroundColor Green
    
    # Crear base de datos
    Write-Host "Creando base de datos tecnophoneDb..." -ForegroundColor Cyan
    docker exec $sqlContainer /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "YourStrong@Passw0rd" -C -Q "IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'tecnophoneDb') CREATE DATABASE tecnophoneDb" 2>&1 | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "OK: Base de datos creada/verificada" -ForegroundColor Green
    } else {
        Write-Host "ADVERTENCIA: Error al crear la base de datos" -ForegroundColor Yellow
    }
} else {
    Write-Host "ADVERTENCIA: SQL Server no respondio, pero puede estar iniciando" -ForegroundColor Yellow
}
Write-Host ""

# Verificar Backend
$backendContainer = if ($mode -eq "2") { "tecnophone-backend-dev" } else { "tecnophone-backend" }
Write-Host "Verificando Backend..." -ForegroundColor Cyan
Start-Sleep -Seconds 5

# Intentar hacer una peticion al health check
$maxAttempts = 15
$backendReady = $false
for ($i = 1; $i -le $maxAttempts; $i++) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:5000/health" -TimeoutSec 2 -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $backendReady = $true
            break
        }
    }
    catch {
        Write-Host "   Intento $i/$maxAttempts - Esperando..." -ForegroundColor Gray
        Start-Sleep -Seconds 2
    }
}

if ($backendReady) {
    Write-Host "OK: Backend esta respondiendo" -ForegroundColor Green
} else {
    Write-Host "ADVERTENCIA: Backend tardo en responder, pero puede estar iniciando" -ForegroundColor Yellow
}
Write-Host ""

# Verificar Frontend
$frontendContainer = if ($mode -eq "2") { "tecnophone-frontend-dev" } else { "tecnophone-frontend" }
Write-Host "Verificando Frontend..." -ForegroundColor Cyan
Start-Sleep -Seconds 5

$frontendPort = "4200"
$maxAttempts = 15
$frontendReady = $false
for ($i = 1; $i -le $maxAttempts; $i++) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:$frontendPort" -TimeoutSec 2 -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $frontendReady = $true
            break
        }
    }
    catch {
        Write-Host "   Intento $i/$maxAttempts - Esperando..." -ForegroundColor Gray
        Start-Sleep -Seconds 2
    }
}

if ($frontendReady) {
    Write-Host "OK: Frontend esta respondiendo" -ForegroundColor Green
} else {
    Write-Host "ADVERTENCIA: Frontend tardo en responder, pero puede estar iniciando" -ForegroundColor Yellow
}
Write-Host ""

# Mostrar estado de los contenedores
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ESTADO DE LOS CONTENEDORES" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
docker-compose -f $composeFile ps
Write-Host ""

# Mostrar logs recientes
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  LOGS RECIENTES" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend:" -ForegroundColor Yellow
docker logs $backendContainer --tail 10
Write-Host ""
Write-Host "Frontend:" -ForegroundColor Yellow
docker logs $frontendContainer --tail 10
Write-Host ""

# Informacion de acceso
Write-Host "========================================" -ForegroundColor Green
Write-Host "  SISTEMA INICIADO CORRECTAMENTE" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "URLs de acceso:" -ForegroundColor Cyan
Write-Host "   Frontend:  http://localhost:$frontendPort" -ForegroundColor White
Write-Host "   Backend:   http://localhost:5000" -ForegroundColor White
Write-Host "   API Docs:  http://localhost:5000/swagger" -ForegroundColor White
Write-Host "   SQL Server: localhost:1433" -ForegroundColor White
Write-Host ""
Write-Host "Credenciales SQL Server:" -ForegroundColor Cyan
Write-Host "   Usuario: sa" -ForegroundColor White
Write-Host "   Password: YourStrong@Passw0rd" -ForegroundColor White
Write-Host ""
Write-Host "Comandos utiles:" -ForegroundColor Cyan
Write-Host "   Ver logs:     docker-compose -f $composeFile logs -f" -ForegroundColor White
Write-Host "   Detener:      docker-compose -f $composeFile down" -ForegroundColor White
Write-Host "   Reiniciar:    docker-compose -f $composeFile restart" -ForegroundColor White
Write-Host "   Estado:       docker-compose -f $composeFile ps" -ForegroundColor White
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Preguntar si desea ver los logs en tiempo real
Write-Host "Deseas ver los logs en tiempo real? (s/n)" -ForegroundColor Cyan
$viewLogs = Read-Host
if ($viewLogs -eq "s" -or $viewLogs -eq "S") {
    Write-Host ""
    Write-Host "Mostrando logs en tiempo real (Ctrl+C para salir)..." -ForegroundColor Yellow
    Write-Host ""
    docker-compose -f $composeFile logs -f
}
