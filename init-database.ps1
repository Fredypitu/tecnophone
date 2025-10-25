# Script para inicializar la base de datos en SQL Server
Write-Host "🔧 Inicializando base de datos..." -ForegroundColor Cyan

# Esperar a que SQL Server esté listo
Write-Host "⏳ Esperando a que SQL Server esté listo..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

# Verificar si SQL Server está respondiendo
$maxRetries = 10
$retryCount = 0
$sqlReady = $false

while (-not $sqlReady -and $retryCount -lt $maxRetries) {
    try {
        $result = docker exec tecnophone-sqlserver /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "YourStrong@Passw0rd" -C -Q "SELECT 1" 2>&1
        if ($LASTEXITCODE -eq 0) {
            $sqlReady = $true
            Write-Host "✅ SQL Server está listo" -ForegroundColor Green
        }
    }
    catch {
        $retryCount++
        Write-Host "⏳ Intento $retryCount de $maxRetries - SQL Server aún no está listo..." -ForegroundColor Yellow
        Start-Sleep -Seconds 5
    }
}

if (-not $sqlReady) {
    Write-Host "❌ Error: SQL Server no respondió después de $maxRetries intentos" -ForegroundColor Red
    exit 1
}

# Crear la base de datos
Write-Host "📦 Creando base de datos tecnophoneDb..." -ForegroundColor Cyan
docker exec tecnophone-sqlserver /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "YourStrong@Passw0rd" -C -Q "IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'tecnophoneDb') CREATE DATABASE tecnophoneDb"

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Base de datos creada exitosamente" -ForegroundColor Green
} else {
    Write-Host "❌ Error al crear la base de datos" -ForegroundColor Red
    exit 1
}

# Verificar que la base de datos existe
Write-Host "🔍 Verificando base de datos..." -ForegroundColor Cyan
docker exec tecnophone-sqlserver /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "YourStrong@Passw0rd" -C -Q "SELECT name FROM sys.databases WHERE name = 'tecnophoneDb'"

Write-Host "✅ Base de datos lista para usar" -ForegroundColor Green
Write-Host ""
Write-Host "🔄 Reiniciando backend para aplicar migraciones..." -ForegroundColor Cyan
docker-compose restart backend

Write-Host ""
Write-Host "✅ Inicialización completada" -ForegroundColor Green
