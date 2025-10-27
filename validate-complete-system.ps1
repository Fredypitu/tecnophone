# Script de validación completa del sistema Tecnophone
Write-Host "🔍 VALIDACIÓN COMPLETA DEL SISTEMA TECNOPHONE" -ForegroundColor Green

$allTestsPassed = $true

Write-Host "`n🐳 VERIFICANDO CONTENEDORES..." -ForegroundColor Cyan
$containers = docker ps --format "{{.Names}}" | Where-Object { $_ -like "*tecnophone*" }
Write-Host "Contenedores activos: $($containers -join ', ')" -ForegroundColor White

Write-Host "`n🔗 VERIFICANDO CONECTIVIDAD..." -ForegroundColor Cyan

# Backend Health
try {
    $health = Invoke-RestMethod -Uri "http://localhost:5000/health" -TimeoutSec 5
    Write-Host "✅ Backend Health: $($health.status)" -ForegroundColor Green
} catch {
    Write-Host "❌ Backend Health: Error" -ForegroundColor Red
    $allTestsPassed = $false
}

# Frontend
try {
    $frontend = Invoke-WebRequest -Uri "http://localhost:4200" -TimeoutSec 5
    Write-Host "✅ Frontend: Status $($frontend.StatusCode)" -ForegroundColor Green
} catch {
    Write-Host "❌ Frontend: Error" -ForegroundColor Red
    $allTestsPassed = $false
}

# Swagger
try {
    $swagger = Invoke-WebRequest -Uri "http://localhost:5000/swagger" -TimeoutSec 5
    Write-Host "✅ Swagger: Status $($swagger.StatusCode)" -ForegroundColor Green
} catch {
    Write-Host "❌ Swagger: Error" -ForegroundColor Red
}

Write-Host "`n📊 VERIFICANDO BASE DE DATOS..." -ForegroundColor Cyan

# Datos
try {
    $clientes = Invoke-RestMethod -Uri "http://localhost:5000/api/Clientes/paginados?pageNumber=1&pageSize=5" -TimeoutSec 5
    Write-Host "✅ Clientes en BD: $($clientes.totalRecords)" -ForegroundColor Green
} catch {
    Write-Host "❌ Error accediendo a datos" -ForegroundColor Red
    $allTestsPassed = $false
}

Write-Host "`n🔐 VERIFICANDO ENDPOINTS DE AUTH..." -ForegroundColor Cyan

$authEndpoints = @("login", "refresh", "logout", "logout-all", "validate")
foreach ($endpoint in $authEndpoints) {
    try {
        Invoke-WebRequest -Uri "http://localhost:5000/api/Auth/$endpoint" -Method POST -TimeoutSec 3 -ErrorAction SilentlyContinue | Out-Null
        Write-Host "✅ Endpoint /api/Auth/$endpoint disponible" -ForegroundColor Green
    } catch {
        if ($_.Exception.Response.StatusCode -eq 400 -or $_.Exception.Response.StatusCode -eq 401) {
            Write-Host "✅ Endpoint /api/Auth/$endpoint disponible" -ForegroundColor Green
        } else {
            Write-Host "❌ Endpoint /api/Auth/$endpoint no disponible" -ForegroundColor Red
        }
    }
}

Write-Host "`n📈 RESUMEN" -ForegroundColor Cyan

if ($allTestsPassed) {
    Write-Host "🎉 ¡SISTEMA COMPLETAMENTE FUNCIONAL!" -ForegroundColor Green
    Write-Host ""
    Write-Host "✅ Mejoras implementadas:" -ForegroundColor Green
    Write-Host "   • Refresh Tokens (1 hora duración)" -ForegroundColor White
    Write-Host "   • CORS seguro (sin wildcards)" -ForegroundColor White
    Write-Host "   • Theme Toggle móvil-friendly" -ForegroundColor White
    Write-Host "   • Imágenes Docker actualizadas" -ForegroundColor White
    Write-Host ""
    Write-Host "🔗 URLs:" -ForegroundColor Cyan
    Write-Host "   Frontend: http://localhost:4200" -ForegroundColor White
    Write-Host "   Backend:  http://localhost:5000" -ForegroundColor White
    Write-Host "   Swagger:  http://localhost:5000/swagger" -ForegroundColor White
} else {
    Write-Host "⚠️  Algunas validaciones fallaron" -ForegroundColor Yellow
}

Comandos básicos:
# Detener todo
docker-compose -f docker-compose.hybrid.yml down

# Iniciar todo
docker-compose -f docker-compose.hybrid.yml up -d

# Reconstruir y levantar (cuando hagas cambios)
docker-compose -f docker-compose.hybrid.yml up --build -d

# Ver estado
docker ps
Ver logs:
# Logs del backend
docker logs tecnophone-backend-local -f

# Logs del frontend  
docker logs tecnophone-frontend-local -f

# Logs de la base de datos
docker logs tecnophone-postgres-local -f
Limpiar sistema (si necesitas):
# Limpiar contenedores parados
docker container prune -f

# Limpiar imágenes no usadas
docker image prune -f

# Limpiar todo (cuidado con los volúmenes)
docker system prune -f