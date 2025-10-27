# Script para probar el sistema de autenticación
Write-Host "🔐 PROBANDO SISTEMA DE AUTENTICACIÓN" -ForegroundColor Green

Write-Host "`n1. Verificando backend..." -ForegroundColor Cyan
try {
    $health = Invoke-RestMethod -Uri "http://localhost:5000/health" -TimeoutSec 5
    Write-Host "✅ Backend: $($health.status)" -ForegroundColor Green
} catch {
    Write-Host "❌ Backend no disponible" -ForegroundColor Red
    exit 1
}

Write-Host "`n2. Verificando endpoint de validación..." -ForegroundColor Cyan
try {
    # Intentar sin token (debe dar error 400)
    Invoke-WebRequest -Uri "http://localhost:5000/api/Auth/validate" -Method POST -TimeoutSec 3 -ErrorAction Stop
    Write-Host "❌ Endpoint debería rechazar requests sin token" -ForegroundColor Red
} catch {
    if ($_.Exception.Response.StatusCode -eq 400) {
        Write-Host "✅ Endpoint rechaza correctamente requests sin token" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Endpoint responde con código: $($_.Exception.Response.StatusCode)" -ForegroundColor Yellow
    }
}

Write-Host "`n3. Verificando frontend..." -ForegroundColor Cyan
try {
    $frontend = Invoke-WebRequest -Uri "http://localhost:4200" -TimeoutSec 5
    Write-Host "✅ Frontend disponible: Status $($frontend.StatusCode)" -ForegroundColor Green
} catch {
    Write-Host "❌ Frontend no disponible" -ForegroundColor Red
}

Write-Host "`n4. Verificando datos..." -ForegroundColor Cyan
try {
    $clientes = Invoke-RestMethod -Uri "http://localhost:5000/api/Clientes/paginados?pageNumber=1&pageSize=3" -TimeoutSec 5
    Write-Host "✅ Datos disponibles: $($clientes.totalRecords) clientes" -ForegroundColor Green
} catch {
    Write-Host "❌ Error accediendo a datos" -ForegroundColor Red
}

Write-Host "`n📋 RESUMEN:" -ForegroundColor Cyan
Write-Host "- Sistema simplificado para usar solo Firebase Auth" -ForegroundColor White
Write-Host "- Eliminados endpoints complejos de refresh tokens" -ForegroundColor White
Write-Host "- AuthService simplificado en frontend" -ForegroundColor White
Write-Host "- Interceptor mejorado para manejar tokens de Firebase" -ForegroundColor White

Write-Host "`n🔗 Para probar:" -ForegroundColor Yellow
Write-Host "1. Ve a http://localhost:4200" -ForegroundColor White
Write-Host "2. Haz login con Firebase" -ForegroundColor White
Write-Host "3. El sistema debería mantenerte logueado" -ForegroundColor White

Write-Host "`n🛠️  Si sigues teniendo problemas:" -ForegroundColor Yellow
Write-Host "- Abre las herramientas de desarrollador (F12)" -ForegroundColor White
Write-Host "- Ve a la pestaña Console" -ForegroundColor White
Write-Host "- Busca errores en rojo" -ForegroundColor White
Write-Host "- Ve a la pestaña Network para ver requests fallidos" -ForegroundColor White