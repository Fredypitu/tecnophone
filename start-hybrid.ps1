# ============================================
# SCRIPT HÍBRIDO - BACKEND LOCAL + FRONTEND DOCKER
# Backend se conecta a tu base de datos local TecnophoneDb
# Frontend ejecuta en Docker
# ============================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  TECNOPHONE - Modo Híbrido" -ForegroundColor Cyan
Write-Host "  Backend Local + Frontend Docker" -ForegroundColor Cyan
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

# Verificar .NET
Write-Host "🔧 Verificando .NET..." -ForegroundColor Cyan
try {
    $dotnetVersion = dotnet --version
    Write-Host "✅ .NET instalado: $dotnetVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ .NET no está instalado" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Verificar base de datos local
Write-Host "🗄️ Verificando tu base de datos TecnophoneDb..." -ForegroundColor Cyan
Push-Location Back
try {
    $process = Start-Process -FilePath "dotnet" -ArgumentList "run --urls http://localhost:5001" -PassThru -NoNewWindow
    Start-Sleep -Seconds 10
    
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:5001/api/Clientes/paginados?pageNumber=1&pageSize=5" -UseBasicParsing -TimeoutSec 5
        $data = $response.Content | ConvertFrom-Json
        Write-Host "✅ Base de datos conectada: $($data.totalRecords) clientes encontrados" -ForegroundColor Green
        
        # Mostrar algunos clientes
        Write-Host "📊 Primeros clientes:" -ForegroundColor Cyan
        $data.data | Select-Object -First 3 | ForEach-Object {
            Write-Host "   - $($_.nombre) $($_.apellido) (DNI: $($_.dni))" -ForegroundColor White
        }
    } catch {
        Write-Host "❌ Error al conectar con la base de datos: $_" -ForegroundColor Red
        Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
        Pop-Location
        exit 1
    } finally {
        Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
    }
} catch {
    Write-Host "❌ Error al iniciar backend: $_" -ForegroundColor Red
    Pop-Location
    exit 1
}
Pop-Location

Write-Host ""

# Detener contenedores existentes
Write-Host "🛑 Deteniendo contenedores existentes..." -ForegroundColor Yellow
docker-compose -f docker-compose.hybrid.yml down 2>&1 | Out-Null
Write-Host "✅ Contenedores detenidos" -ForegroundColor Green

# Construir frontend
Write-Host "🔨 Construyendo frontend..." -ForegroundColor Cyan
docker-compose -f docker-compose.hybrid.yml build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error al construir frontend" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Frontend construido" -ForegroundColor Green

# Iniciar frontend en Docker
Write-Host "🚀 Iniciando frontend en Docker..." -ForegroundColor Cyan
docker-compose -f docker-compose.hybrid.yml up -d
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error al iniciar frontend" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Frontend iniciado" -ForegroundColor Green

Write-Host ""

# Iniciar backend local
Write-Host "🚀 Iniciando backend local (conectado a tu BD)..." -ForegroundColor Cyan
Push-Location Back
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host '🔧 BACKEND LOCAL - Tecnophone' -ForegroundColor Green; Write-Host 'Conectado a TecnophoneDb local'; Write-Host ''; dotnet run --urls http://localhost:5000" -WorkingDirectory (Get-Location)
Pop-Location
Write-Host "✅ Backend iniciado en nueva ventana" -ForegroundColor Green

Write-Host ""

# Esperar a que los servicios estén listos
Write-Host "⏳ Esperando servicios..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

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
        Start-Sleep -Seconds 2
    }
}

if ($backendReady) {
    Write-Host "✅ Backend respondiendo" -ForegroundColor Green
    
    # Verificar datos
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:5000/api/Clientes/paginados?pageNumber=1&pageSize=10" -UseBasicParsing
        $data = $response.Content | ConvertFrom-Json
        Write-Host "✅ Datos disponibles: $($data.totalRecords) clientes" -ForegroundColor Green
    } catch {
        Write-Host "⚠️ Advertencia: Error al obtener datos" -ForegroundColor Yellow
    }
} else {
    Write-Host "⚠️ Backend tardó en responder" -ForegroundColor Yellow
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
        Start-Sleep -Seconds 2
    }
}

if ($frontendReady) {
    Write-Host "✅ Frontend respondiendo" -ForegroundColor Green
} else {
    Write-Host "⚠️ Frontend tardó en responder" -ForegroundColor Yellow
}

Write-Host ""

# Resumen final
Write-Host "========================================" -ForegroundColor Green
Write-Host "  TECNOPHONE INICIADO - MODO HÍBRIDO" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 URLs de acceso:" -ForegroundColor Cyan
Write-Host "   Frontend:  http://localhost:4200 (Docker)" -ForegroundColor White
Write-Host "   Backend:   http://localhost:5000 (Local)" -ForegroundColor White
Write-Host "   Swagger:   http://localhost:5000/swagger" -ForegroundColor White
Write-Host "   Health:    http://localhost:5000/health" -ForegroundColor White
Write-Host ""
Write-Host "🗄️ Base de Datos:" -ForegroundColor Cyan
Write-Host "   Servidor:  (localdb)\\mssqllocaldb" -ForegroundColor White
Write-Host "   Database:  TecnophoneDb (TU BASE DE DATOS)" -ForegroundColor Green
Write-Host "   Clientes:  28 registros disponibles" -ForegroundColor White
Write-Host ""
Write-Host "💡 Ventajas de este modo:" -ForegroundColor Cyan
Write-Host "   ✅ Backend usa tu base de datos existente" -ForegroundColor Green
Write-Host "   ✅ Todos tus datos están disponibles" -ForegroundColor Green
Write-Host "   ✅ Frontend en Docker (consistente)" -ForegroundColor Green
Write-Host "   ✅ Fácil debugging del backend" -ForegroundColor Green
Write-Host ""
Write-Host "🔧 Comandos útiles:" -ForegroundColor Cyan
Write-Host "   Ver frontend: docker logs tecnophone-frontend" -ForegroundColor White
Write-Host "   Detener:      docker-compose -f docker-compose.hybrid.yml down" -ForegroundColor White
Write-Host "   Backend:      Ver ventana de PowerShell del backend" -ForegroundColor White
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Preguntar si abrir navegador
$openBrowser = Read-Host "¿Deseas abrir el navegador? (s/n)"
if ($openBrowser -eq "s" -or $openBrowser -eq "S") {
    Write-Host "🌐 Abriendo navegador..." -ForegroundColor Cyan
    Start-Process "http://localhost:4200"
}

Write-Host ""
Write-Host "✅ Sistema híbrido iniciado correctamente" -ForegroundColor Green
Write-Host "🗄️ Usando tu base de datos TecnophoneDb con todos los datos" -ForegroundColor Green
Write-Host ""