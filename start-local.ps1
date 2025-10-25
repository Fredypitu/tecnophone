# ============================================
# SCRIPT PARA INICIAR BACKEND Y FRONTEND LOCAL
# Sistema de Gestión de Reparaciones - Tecnophone
# ============================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  TECNOPHONE - Inicio Local" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar que estamos en el directorio correcto
if (-not (Test-Path "Back") -or -not (Test-Path "Front")) {
    Write-Host "❌ ERROR: Debes ejecutar este script desde el directorio raíz del proyecto" -ForegroundColor Red
    Write-Host "   Directorio actual: $(Get-Location)" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Directorio correcto" -ForegroundColor Green
Write-Host ""

# Verificar .NET
Write-Host "🔍 Verificando .NET..." -ForegroundColor Cyan
try {
    $dotnetVersion = dotnet --version
    Write-Host "✅ .NET instalado: $dotnetVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ ERROR: .NET no está instalado" -ForegroundColor Red
    Write-Host "   Descarga desde: https://dotnet.microsoft.com/download" -ForegroundColor Yellow
    exit 1
}
Write-Host ""

# Verificar Node.js
Write-Host "🔍 Verificando Node.js..." -ForegroundColor Cyan
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js instalado: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ ERROR: Node.js no está instalado" -ForegroundColor Red
    Write-Host "   Descarga desde: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}
Write-Host ""

# Preguntar qué servicios iniciar
Write-Host "¿Qué servicios deseas iniciar?" -ForegroundColor Cyan
Write-Host "   1. Backend y Frontend (Ambos)" -ForegroundColor White
Write-Host "   2. Solo Backend" -ForegroundColor White
Write-Host "   3. Solo Frontend" -ForegroundColor White
Write-Host ""
$option = Read-Host "Ingresa tu opción (1, 2 o 3)"

$startBackend = $false
$startFrontend = $false

switch ($option) {
    "1" { $startBackend = $true; $startFrontend = $true }
    "2" { $startBackend = $true }
    "3" { $startFrontend = $true }
    default {
        Write-Host "❌ Opción inválida" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""

# Iniciar Backend
if ($startBackend) {
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "  INICIANDO BACKEND" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    
    Write-Host "📦 Restaurando paquetes del backend..." -ForegroundColor Cyan
    Push-Location Back
    dotnet restore | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Paquetes restaurados" -ForegroundColor Green
    } else {
        Write-Host "❌ Error al restaurar paquetes" -ForegroundColor Red
        Pop-Location
        exit 1
    }
    
    Write-Host "🔨 Compilando backend..." -ForegroundColor Cyan
    dotnet build | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Backend compilado" -ForegroundColor Green
    } else {
        Write-Host "❌ Error al compilar backend" -ForegroundColor Red
        Pop-Location
        exit 1
    }
    
    Write-Host "🚀 Iniciando backend en http://localhost:5000..." -ForegroundColor Cyan
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host '🚀 BACKEND - Tecnophone' -ForegroundColor Cyan; Write-Host ''; dotnet run --urls http://localhost:5000" -WorkingDirectory (Get-Location)
    Write-Host "✅ Backend iniciado en nueva ventana" -ForegroundColor Green
    Pop-Location
    Write-Host ""
    
    # Esperar a que el backend esté listo
    Write-Host "⏳ Esperando a que el backend esté listo..." -ForegroundColor Yellow
    $backendReady = $false
    $maxAttempts = 30
    for ($i = 1; $i -le $maxAttempts; $i++) {
        Start-Sleep -Seconds 2
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:5000/health" -UseBasicParsing -TimeoutSec 2
            if ($response.StatusCode -eq 200) {
                $backendReady = $true
                break
            }
        } catch {
            Write-Host "   Intento $i/$maxAttempts..." -ForegroundColor Gray
        }
    }
    
    if ($backendReady) {
        Write-Host "✅ Backend está respondiendo" -ForegroundColor Green
        
        # Probar endpoint de clientes
        Write-Host "📊 Probando conexión a base de datos..." -ForegroundColor Cyan
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:5000/api/Clientes/paginados?pageNumber=1&pageSize=10" -UseBasicParsing
            $data = $response.Content | ConvertFrom-Json
            Write-Host "✅ Base de datos conectada - $($data.totalRecords) clientes encontrados" -ForegroundColor Green
        } catch {
            Write-Host "⚠️  Advertencia: No se pudo conectar a la base de datos" -ForegroundColor Yellow
        }
    } else {
        Write-Host "⚠️  Advertencia: Backend tardó en responder" -ForegroundColor Yellow
    }
    Write-Host ""
}

# Iniciar Frontend
if ($startFrontend) {
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "  INICIANDO FRONTEND" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    
    Write-Host "📦 Verificando dependencias del frontend..." -ForegroundColor Cyan
    Push-Location Front
    if (-not (Test-Path "node_modules")) {
        Write-Host "📦 Instalando dependencias (esto puede tardar)..." -ForegroundColor Yellow
        npm install --legacy-peer-deps
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Dependencias instaladas" -ForegroundColor Green
        } else {
            Write-Host "❌ Error al instalar dependencias" -ForegroundColor Red
            Pop-Location
            exit 1
        }
    } else {
        Write-Host "✅ Dependencias ya instaladas" -ForegroundColor Green
    }
    
    Write-Host "🚀 Iniciando frontend en http://localhost:4200..." -ForegroundColor Cyan
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host '🚀 FRONTEND - Tecnophone' -ForegroundColor Cyan; Write-Host ''; npm start" -WorkingDirectory (Get-Location)
    Write-Host "✅ Frontend iniciado en nueva ventana" -ForegroundColor Green
    Pop-Location
    Write-Host ""
    
    # Esperar a que el frontend esté listo
    Write-Host "⏳ Esperando a que el frontend compile (esto puede tardar)..." -ForegroundColor Yellow
    $frontendReady = $false
    $maxAttempts = 60
    for ($i = 1; $i -le $maxAttempts; $i++) {
        Start-Sleep -Seconds 2
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:4200" -UseBasicParsing -TimeoutSec 2
            if ($response.StatusCode -eq 200) {
                $frontendReady = $true
                break
            }
        } catch {
            if ($i % 5 -eq 0) {
                Write-Host "   Compilando... $i/$maxAttempts segundos" -ForegroundColor Gray
            }
        }
    }
    
    if ($frontendReady) {
        Write-Host "✅ Frontend está respondiendo" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Advertencia: Frontend tardó en compilar, pero puede estar iniciando" -ForegroundColor Yellow
    }
    Write-Host ""
}

# Resumen final
Write-Host "========================================" -ForegroundColor Green
Write-Host "  SISTEMA INICIADO" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

if ($startBackend) {
    Write-Host "🌐 Backend:" -ForegroundColor Cyan
    Write-Host "   URL:     http://localhost:5000" -ForegroundColor White
    Write-Host "   Swagger: http://localhost:5000/swagger" -ForegroundColor White
    Write-Host "   Health:  http://localhost:5000/health" -ForegroundColor White
    Write-Host ""
}

if ($startFrontend) {
    Write-Host "🌐 Frontend:" -ForegroundColor Cyan
    Write-Host "   URL:     http://localhost:4200" -ForegroundColor White
    Write-Host ""
}

Write-Host "📊 Base de Datos:" -ForegroundColor Cyan
Write-Host "   Servidor: (localdb)\\mssqllocaldb" -ForegroundColor White
Write-Host "   Database: TecnophoneDb" -ForegroundColor White
Write-Host "   Auth:     Windows (Trusted_Connection)" -ForegroundColor White
Write-Host ""

Write-Host "💡 Consejos:" -ForegroundColor Cyan
Write-Host "   - Los servicios se ejecutan en ventanas separadas" -ForegroundColor White
Write-Host "   - Cierra las ventanas para detener los servicios" -ForegroundColor White
Write-Host "   - Presiona Ctrl+C en cada ventana para detener" -ForegroundColor White
Write-Host ""

Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Preguntar si desea abrir el navegador
if ($startFrontend) {
    Write-Host "¿Deseas abrir el navegador? (s/n)" -ForegroundColor Cyan
    $openBrowser = Read-Host
    if ($openBrowser -eq "s" -or $openBrowser -eq "S") {
        Write-Host "🌐 Abriendo navegador..." -ForegroundColor Cyan
        Start-Process "http://localhost:4200"
    }
}

Write-Host ""
Write-Host "✅ Script completado" -ForegroundColor Green
Write-Host ""
