# Script de prueba del sistema Tecnophone
Write-Host "Test del Sistema Tecnophone" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar Docker
Write-Host "1. Verificando Docker..." -ForegroundColor Yellow
try {
    docker info | Out-Null
    Write-Host "   OK: Docker esta corriendo" -ForegroundColor Green
} catch {
    Write-Host "   ERROR: Docker no esta corriendo" -ForegroundColor Red
    exit 1
}

# Verificar archivos necesarios
Write-Host ""
Write-Host "2. Verificando archivos..." -ForegroundColor Yellow
$files = @(
    "docker-compose.unified.yml",
    "start.ps1",
    "start.sh",
    "init-db.sql",
    "Back/Dockerfile",
    "Front/Dockerfile",
    "Front/nginx.conf"
)

$allFilesExist = $true
foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host "   OK: $file" -ForegroundColor Green
    } else {
        Write-Host "   ERROR: $file NO ENCONTRADO" -ForegroundColor Red
        $allFilesExist = $false
    }
}

if (-not $allFilesExist) {
    Write-Host ""
    Write-Host "ERROR: Faltan archivos necesarios" -ForegroundColor Red
    exit 1
}

# Verificar configuracion de docker-compose
Write-Host ""
Write-Host "3. Validando docker-compose..." -ForegroundColor Yellow
try {
    docker-compose -f docker-compose.unified.yml config | Out-Null
    Write-Host "   OK: Configuracion valida" -ForegroundColor Green
} catch {
    Write-Host "   ERROR: Error en configuracion" -ForegroundColor Red
    exit 1
}

# Verificar puertos disponibles
Write-Host ""
Write-Host "4. Verificando puertos..." -ForegroundColor Yellow
$ports = @(4200, 5000, 5432)
$portsAvailable = $true

foreach ($port in $ports) {
    $connection = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if ($connection) {
        Write-Host "   ADVERTENCIA: Puerto $port en uso" -ForegroundColor Yellow
        $portsAvailable = $false
    } else {
        Write-Host "   OK: Puerto $port disponible" -ForegroundColor Green
    }
}

if (-not $portsAvailable) {
    Write-Host ""
    Write-Host "ADVERTENCIA: Algunos puertos estan en uso" -ForegroundColor Yellow
}

# Resumen
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "RESUMEN DEL TEST" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if ($allFilesExist -and $portsAvailable) {
    Write-Host "OK: Sistema listo para iniciar" -ForegroundColor Green
    Write-Host ""
    Write-Host "Para iniciar el sistema ejecuta:" -ForegroundColor Cyan
    Write-Host "   .\start.ps1" -ForegroundColor White
} else {
    Write-Host "ADVERTENCIA: Revisa los problemas detectados" -ForegroundColor Yellow
}

Write-Host ""
