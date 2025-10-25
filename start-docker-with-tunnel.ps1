# ============================================
# SCRIPT PARA DOCKER + CLOUDFLARE TUNNEL
# Sistema de Gestión de Reparaciones - Tecnophone
# ============================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  TECNOPHONE - Docker + Tunnel" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar Docker
Write-Host "🐳 Verificando Docker..." -ForegroundColor Cyan
try {
    docker info | Out-Null
    Write-Host "✅ Docker está corriendo" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker no está corriendo. Inicia Docker Desktop." -ForegroundColor Red
    exit 1
}

# Verificar Cloudflare Tunnel
Write-Host "☁️  Verificando Cloudflare Tunnel..." -ForegroundColor Cyan
try {
    cloudflared --version | Out-Null
    Write-Host "✅ Cloudflared instalado" -ForegroundColor Green
} catch {
    Write-Host "❌ Cloudflared no instalado. Ejecuta setup-cloudflare-tunnel.ps1 primero" -ForegroundColor Red
    exit 1
}

# Verificar configuración de tunnel
if (-not (Test-Path "cloudflare-tunnel.yml")) {
    Write-Host "❌ Configuración de tunnel no encontrada. Ejecuta setup-cloudflare-tunnel.ps1 primero" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Detener contenedores existentes
Write-Host "🛑 Deteniendo contenedores existentes..." -ForegroundColor Yellow
docker-compose down 2>&1 | Out-Null
Write-Host "✅ Contenedores detenidos" -ForegroundColor Green
Write-Host ""

# Construir imágenes
Write-Host "🔨 Construyendo imágenes..." -ForegroundColor Cyan
docker-compose build --no-cache
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error al construir imágenes" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Imágenes construidas" -ForegroundColor Green
Write-Host ""

# Levantar contenedores
Write-Host "🚀 Iniciando contenedores..." -ForegroundColor Cyan
docker-compose up -d
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error al iniciar contenedores" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Contenedores iniciados" -ForegroundColor Green
Write-Host ""

# Esperar a que los servicios estén listos
Write-Host "⏳ Esperando servicios..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

# Verificar backend
Write-Host "🔍 Verificando backend..." -ForegroundColor Cyan
$backendReady = $false
for ($i = 1; $i -le 20; $i++) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:5000/health" -UseBasicParsing -TimeoutSec 2
        if ($response.StatusCode -eq 200) {
            $backendReady = $true
            break
        }
    } catch {
        Write-Host "   Intento $i/20..." -ForegroundColor Gray
        Start-Sleep -Seconds 3
    }
}

if ($backendReady) {
    Write-Host "✅ Backend respondiendo" -ForegroundColor Green
} else {
    Write-Host "⚠️  Backend tardó en responder" -ForegroundColor Yellow
}

# Verificar frontend
Write-Host "🔍 Verificando frontend..." -ForegroundColor Cyan
$frontendReady = $false
for ($i = 1; $i -le 20; $i++) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:4200" -UseBasicParsing -TimeoutSec 2
        if ($response.StatusCode -eq 200) {
            $frontendReady = $true
            break
        }
    } catch {
        Write-Host "   Intento $i/20..." -ForegroundColor Gray
        Start-Sleep -Seconds 3
    }
}

if ($frontendReady) {
    Write-Host "✅ Frontend respondiendo" -ForegroundColor Green
} else {
    Write-Host "⚠️  Frontend tardó en responder" -ForegroundColor Yellow
}

Write-Host ""

# Inicializar base de datos
Write-Host "🗄️  Inicializando base de datos..." -ForegroundColor Cyan
Start-Sleep -Seconds 10

# Crear base de datos TecnophoneDb
docker exec tecnophone-sqlserver /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "YourStrong@Passw0rd" -C -Q "IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'TecnophoneDb') CREATE DATABASE TecnophoneDb" 2>&1 | Out-Null

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Base de datos TecnophoneDb lista" -ForegroundColor Green
} else {
    Write-Host "⚠️  Advertencia: Error al crear base de datos" -ForegroundColor Yellow
}

# Reiniciar backend para aplicar migraciones
Write-Host "🔄 Aplicando migraciones..." -ForegroundColor Cyan
docker-compose restart backend 2>&1 | Out-Null
Start-Sleep -Seconds 15

Write-Host ""

# Iniciar Cloudflare Tunnel
Write-Host "☁️  Iniciando Cloudflare Tunnel..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host '☁️ CLOUDFLARE TUNNEL - Tecnophone' -ForegroundColor Magenta; Write-Host ''; cloudflared tunnel --config cloudflare-tunnel.yml run"
Write-Host "✅ Tunnel iniciado en nueva ventana" -ForegroundColor Green
Write-Host ""

# Obtener información del dominio
$configContent = Get-Content "cloudflare-tunnel.yml" -Raw
$domainMatch = $configContent | Select-String "hostname: (.+)" | ForEach-Object { $_.Matches[0].Groups[1].Value }
$publicDomain = if ($domainMatch) { $domainMatch.Trim() } else { "tu-dominio.com" }

# Resumen final
Write-Host "========================================" -ForegroundColor Green
Write-Host "  TECNOPHONE INICIADO CON TUNNEL" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 URLs LOCALES:" -ForegroundColor Cyan
Write-Host "   Frontend:  http://localhost:4200" -ForegroundColor White
Write-Host "   Backend:   http://localhost:5000" -ForegroundColor White
Write-Host "   Swagger:   http://localhost:5000/swagger" -ForegroundColor White
Write-Host ""
Write-Host "🌍 URLs PÚBLICAS:" -ForegroundColor Cyan
Write-Host "   App:       https://$publicDomain" -ForegroundColor Green
Write-Host "   API:       https://$publicDomain/api" -ForegroundColor Green
Write-Host "   Swagger:   https://$publicDomain/swagger" -ForegroundColor Green
Write-Host ""
Write-Host "📱 ACCESO MÓVIL:" -ForegroundColor Cyan
Write-Host "   Usa https://$publicDomain desde cualquier dispositivo" -ForegroundColor Green
Write-Host ""
Write-Host "🐳 DOCKER:" -ForegroundColor Cyan
Write-Host "   Estado:    docker-compose ps" -ForegroundColor White
Write-Host "   Logs:      docker-compose logs -f" -ForegroundColor White
Write-Host "   Detener:   docker-compose down" -ForegroundColor White
Write-Host ""
Write-Host "☁️  TUNNEL:" -ForegroundColor Cyan
Write-Host "   Estado:    Ejecutándose en ventana separada" -ForegroundColor White
Write-Host "   Detener:   Ctrl+C en la ventana del tunnel" -ForegroundColor White
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Preguntar si abrir navegador
$openBrowser = Read-Host "¿Deseas abrir el navegador? (s/n)"
if ($openBrowser -eq "s" -or $openBrowser -eq "S") {
    Write-Host "🌐 Abriendo navegador..." -ForegroundColor Cyan
    Start-Process "https://$publicDomain"
}

Write-Host ""
Write-Host "✅ Sistema completamente iniciado" -ForegroundColor Green
Write-Host "📱 Accesible desde dispositivos móviles" -ForegroundColor Green
Write-Host ""