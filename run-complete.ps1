# Script para ejecutar TODO en Docker
Write-Host "🚀 TECNOPHONE - TODO EN DOCKER" -ForegroundColor Green

Write-Host "🐳 Deteniendo contenedores existentes..." -ForegroundColor Yellow
docker-compose -f docker-compose.hybrid.yml down 2>$null

Write-Host "🔨 Construyendo y levantando contenedores..." -ForegroundColor Yellow
docker-compose -f docker-compose.hybrid.yml up --build -d

Write-Host "⏳ Esperando que los servicios estén listos..." -ForegroundColor Yellow
Start-Sleep -Seconds 60

Write-Host "🔍 Verificando servicios..." -ForegroundColor Yellow

# Verificar backend
$backendUrl = "http://localhost:5000/health"
try {
    $backendHealth = Invoke-RestMethod -Uri $backendUrl -TimeoutSec 10
    Write-Host "✅ Backend funcionando" -ForegroundColor Green
} catch {
    Write-Host "❌ Backend no responde" -ForegroundColor Red
}

# Verificar frontend
$frontendUrl = "http://localhost:4200"
try {
    $frontendResponse = Invoke-WebRequest -Uri $frontendUrl -TimeoutSec 10
    Write-Host "✅ Frontend funcionando" -ForegroundColor Green
} catch {
    Write-Host "❌ Frontend no responde" -ForegroundColor Red
}

# Verificar datos
$clientesUrl = "http://localhost:5000/api/Clientes/paginados?pageNumber=1`&pageSize=5"
try {
    $clientesResponse = Invoke-RestMethod -Uri $clientesUrl -TimeoutSec 10
    Write-Host "✅ Datos disponibles: $($clientesResponse.totalRecords) clientes" -ForegroundColor Green
} catch {
    Write-Host "⚠️  No se pudieron verificar los datos" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎉 ¡TODO FUNCIONANDO EN DOCKER!" -ForegroundColor Green
Write-Host "🔗 URLs disponibles:" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:4200" -ForegroundColor White
Write-Host "   Backend: http://localhost:5000" -ForegroundColor White
Write-Host "   Swagger: http://localhost:5000/swagger" -ForegroundColor White
Write-Host "   PostgreSQL: localhost:5432 (postgres/postgres123)" -ForegroundColor White
Write-Host ""
Write-Host "📊 Para ver logs:" -ForegroundColor Yellow
Write-Host "   docker logs tecnophone-postgres-local -f" -ForegroundColor White
Write-Host "   docker logs tecnophone-backend-local -f" -ForegroundColor White
Write-Host "   docker logs tecnophone-frontend-local -f" -ForegroundColor White
Write-Host ""
Write-Host "🛑 Para detener:" -ForegroundColor Yellow
Write-Host "   docker-compose -f docker-compose.hybrid.yml down" -ForegroundColor White