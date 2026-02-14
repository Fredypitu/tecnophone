# Script para desplegar el frontend a Firebase
# Uso: .\deploy-frontend.ps1

Write-Host "Desplegando Frontend a Firebase..." -ForegroundColor Cyan
Write-Host ""

# Verificar que estamos en el directorio correcto
if (-not (Test-Path "Front")) {
    Write-Host "Error: Debes ejecutar este script desde la raíz del proyecto" -ForegroundColor Red
    exit 1
}

# Navegar al directorio del frontend
Set-Location Front

Write-Host "Instalando dependencias..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "Error al instalar dependencias" -ForegroundColor Red
    Set-Location ..
    exit 1
}

Write-Host ""
Write-Host "Compilando para producción..." -ForegroundColor Yellow
npm run build --configuration=production

if ($LASTEXITCODE -ne 0) {
    Write-Host "Error al compilar" -ForegroundColor Red
    Set-Location ..
    exit 1
}

Write-Host ""
Write-Host "Desplegando a Firebase..." -ForegroundColor Yellow
firebase deploy --only hosting

if ($LASTEXITCODE -ne 0) {
    Write-Host "Error al desplegar" -ForegroundColor Red
    Set-Location ..
    exit 1
}

Set-Location ..

Write-Host ""
Write-Host "¡Deploy exitoso!" -ForegroundColor Green
Write-Host ""
Write-Host "Tu aplicación está disponible en:" -ForegroundColor Cyan
Write-Host "   https://tecnophone-d871f.web.app" -ForegroundColor White
Write-Host ""
