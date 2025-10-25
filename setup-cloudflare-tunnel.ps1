# ============================================
# SCRIPT PARA CONFIGURAR CLOUDFLARE TUNNEL
# Sistema de Gestión de Reparaciones - Tecnophone
# ============================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  CLOUDFLARE TUNNEL SETUP" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar si cloudflared está instalado
Write-Host "🔍 Verificando Cloudflare Tunnel..." -ForegroundColor Cyan
try {
    $version = cloudflared --version 2>&1
    Write-Host "✅ Cloudflared instalado: $version" -ForegroundColor Green
} catch {
    Write-Host "❌ Cloudflared no está instalado" -ForegroundColor Red
    Write-Host ""
    Write-Host "📥 INSTALACIÓN REQUERIDA:" -ForegroundColor Yellow
    Write-Host "   1. Ve a: https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation/" -ForegroundColor White
    Write-Host "   2. Descarga cloudflared para Windows" -ForegroundColor White
    Write-Host "   3. Agrega cloudflared.exe al PATH del sistema" -ForegroundColor White
    Write-Host ""
    Write-Host "   O ejecuta este comando en PowerShell como Administrador:" -ForegroundColor White
    Write-Host "   winget install --id Cloudflare.cloudflared" -ForegroundColor Cyan
    Write-Host ""
    exit 1
}
Write-Host ""

# Verificar autenticación
Write-Host "🔐 Verificando autenticación..." -ForegroundColor Cyan
if (-not (Test-Path "$env:USERPROFILE\.cloudflared\cert.pem")) {
    Write-Host "❌ No estás autenticado con Cloudflare" -ForegroundColor Red
    Write-Host ""
    Write-Host "🔑 AUTENTICACIÓN REQUERIDA:" -ForegroundColor Yellow
    Write-Host "   1. Ejecuta: cloudflared tunnel login" -ForegroundColor Cyan
    Write-Host "   2. Se abrirá tu navegador para autorizar" -ForegroundColor White
    Write-Host "   3. Selecciona tu dominio de Cloudflare" -ForegroundColor White
    Write-Host ""
    
    $auth = Read-Host "¿Deseas autenticarte ahora? (s/n)"
    if ($auth -eq "s" -or $auth -eq "S") {
        Write-Host "🌐 Abriendo navegador para autenticación..." -ForegroundColor Cyan
        cloudflared tunnel login
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Autenticación exitosa" -ForegroundColor Green
        } else {
            Write-Host "❌ Error en la autenticación" -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host "⚠️  Ejecuta 'cloudflared tunnel login' antes de continuar" -ForegroundColor Yellow
        exit 1
    }
} else {
    Write-Host "✅ Ya estás autenticado" -ForegroundColor Green
}
Write-Host ""

# Solicitar información del dominio
Write-Host "🌐 CONFIGURACIÓN DEL DOMINIO:" -ForegroundColor Cyan
Write-Host ""
$domain = Read-Host "Ingresa tu dominio (ej: midominio.com)"
if ([string]::IsNullOrWhiteSpace($domain)) {
    Write-Host "❌ Dominio requerido" -ForegroundColor Red
    exit 1
}

$subdomain = Read-Host "Ingresa el subdominio para la app (ej: tecnophone) [opcional]"
if ([string]::IsNullOrWhiteSpace($subdomain)) {
    $fullDomain = $domain
} else {
    $fullDomain = "$subdomain.$domain"
}

Write-Host ""
Write-Host "📋 CONFIGURACIÓN:" -ForegroundColor Cyan
Write-Host "   Dominio completo: $fullDomain" -ForegroundColor White
Write-Host "   Frontend: https://$fullDomain" -ForegroundColor White
Write-Host "   Backend API: https://$fullDomain/api" -ForegroundColor White
Write-Host "   Swagger: https://$fullDomain/swagger" -ForegroundColor White
Write-Host ""

$confirm = Read-Host "¿Es correcta esta configuración? (s/n)"
if ($confirm -ne "s" -and $confirm -ne "S") {
    Write-Host "❌ Configuración cancelada" -ForegroundColor Red
    exit 1
}

# Crear tunnel
$tunnelName = "tecnophone-app"
Write-Host ""
Write-Host "🚇 Creando tunnel '$tunnelName'..." -ForegroundColor Cyan

# Verificar si el tunnel ya existe
$existingTunnel = cloudflared tunnel list 2>&1 | Select-String $tunnelName
if ($existingTunnel) {
    Write-Host "✅ Tunnel '$tunnelName' ya existe" -ForegroundColor Green
} else {
    cloudflared tunnel create $tunnelName
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Tunnel '$tunnelName' creado exitosamente" -ForegroundColor Green
    } else {
        Write-Host "❌ Error al crear el tunnel" -ForegroundColor Red
        exit 1
    }
}
Write-Host ""

# Actualizar archivo de configuración
Write-Host "📝 Actualizando configuración..." -ForegroundColor Cyan
$configContent = @"
# Configuración de Cloudflare Tunnel para Tecnophone
tunnel: $tunnelName
credentials-file: $env:USERPROFILE\.cloudflared\$tunnelName.json

# Configuración de ingress
ingress:
  # Frontend Angular - Ruta principal
  - hostname: $fullDomain
    service: http://localhost:4200
    
  # Backend API - Subruta /api
  - hostname: $fullDomain
    path: /api/*
    service: http://localhost:5000
    
  # Swagger Documentation - Subruta /swagger
  - hostname: $fullDomain
    path: /swagger/*
    service: http://localhost:5000
    
  # Health Check - Subruta /health
  - hostname: $fullDomain
    path: /health
    service: http://localhost:5000
    
  # Catch-all rule (requerido)
  - service: http_status:404

# Configuración adicional
originRequest:
  connectTimeout: 30s
  tlsTimeout: 30s
  keepAliveConnections: 100
  keepAliveTimeout: 90s
  httpHostHeader: $fullDomain
  noTLSVerify: true

loglevel: info
"@

$configContent | Out-File -FilePath "cloudflare-tunnel.yml" -Encoding UTF8
Write-Host "✅ Archivo de configuración actualizado" -ForegroundColor Green
Write-Host ""

# Configurar DNS
Write-Host "🌐 Configurando DNS..." -ForegroundColor Cyan
cloudflared tunnel route dns $tunnelName $fullDomain
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ DNS configurado para $fullDomain" -ForegroundColor Green
} else {
    Write-Host "⚠️  Advertencia: Error al configurar DNS automáticamente" -ForegroundColor Yellow
    Write-Host "   Configura manualmente un registro CNAME en Cloudflare:" -ForegroundColor White
    Write-Host "   Nombre: $fullDomain" -ForegroundColor Cyan
    Write-Host "   Destino: $tunnelName.cfargotunnel.com" -ForegroundColor Cyan
}
Write-Host ""

# Actualizar configuración del frontend
Write-Host "🔧 Actualizando configuración del frontend..." -ForegroundColor Cyan
$frontendEnvPath = "Front/src/environments/environment.ts"
if (Test-Path $frontendEnvPath) {
    $envContent = Get-Content $frontendEnvPath -Raw
    $newEnvContent = $envContent -replace 'endpoint: "http://localhost:5000"', "endpoint: `"https://$fullDomain`""
    $newEnvContent | Out-File -FilePath $frontendEnvPath -Encoding UTF8
    Write-Host "✅ Frontend configurado para usar https://$fullDomain" -ForegroundColor Green
} else {
    Write-Host "⚠️  Archivo de environment no encontrado" -ForegroundColor Yellow
}
Write-Host ""

# Crear script de inicio
Write-Host "📜 Creando script de inicio..." -ForegroundColor Cyan
$startScript = @"
# Script para iniciar Tecnophone con Cloudflare Tunnel
Write-Host "🚀 Iniciando Tecnophone con Cloudflare Tunnel..." -ForegroundColor Cyan
Write-Host ""

# Iniciar servicios locales
Write-Host "📱 Iniciando servicios locales..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host '🔧 BACKEND - Tecnophone' -ForegroundColor Green; cd Back; dotnet run --urls http://localhost:5000" -WorkingDirectory `$PWD
Start-Sleep -Seconds 3
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host '🌐 FRONTEND - Tecnophone' -ForegroundColor Blue; cd Front; npm start" -WorkingDirectory `$PWD

# Esperar a que los servicios estén listos
Write-Host "⏳ Esperando servicios..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

# Iniciar Cloudflare Tunnel
Write-Host "🌐 Iniciando Cloudflare Tunnel..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host '☁️ CLOUDFLARE TUNNEL' -ForegroundColor Magenta; cloudflared tunnel --config cloudflare-tunnel.yml run" -WorkingDirectory `$PWD

Write-Host ""
Write-Host "✅ Tecnophone iniciado!" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 URLs de acceso:" -ForegroundColor Cyan
Write-Host "   Local Frontend:  http://localhost:4200" -ForegroundColor White
Write-Host "   Local Backend:   http://localhost:5000" -ForegroundColor White
Write-Host "   Público:         https://$fullDomain" -ForegroundColor Green
Write-Host "   API Pública:     https://$fullDomain/api" -ForegroundColor Green
Write-Host "   Swagger Público: https://$fullDomain/swagger" -ForegroundColor Green
Write-Host ""
Write-Host "📱 Ahora puedes acceder desde cualquier dispositivo!" -ForegroundColor Green
"@

$startScript | Out-File -FilePath "start-with-tunnel.ps1" -Encoding UTF8
Write-Host "✅ Script 'start-with-tunnel.ps1' creado" -ForegroundColor Green
Write-Host ""

# Resumen final
Write-Host "========================================" -ForegroundColor Green
Write-Host "  CLOUDFLARE TUNNEL CONFIGURADO" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "🎉 ¡Configuración completada!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 RESUMEN:" -ForegroundColor Cyan
Write-Host "   Tunnel: $tunnelName" -ForegroundColor White
Write-Host "   Dominio: https://$fullDomain" -ForegroundColor White
Write-Host "   Config: cloudflare-tunnel.yml" -ForegroundColor White
Write-Host ""
Write-Host "🚀 PARA INICIAR:" -ForegroundColor Cyan
Write-Host "   .\start-with-tunnel.ps1" -ForegroundColor White
Write-Host ""
Write-Host "🌐 URLS PÚBLICAS:" -ForegroundColor Cyan
Write-Host "   App:     https://$fullDomain" -ForegroundColor Green
Write-Host "   API:     https://$fullDomain/api" -ForegroundColor Green
Write-Host "   Swagger: https://$fullDomain/swagger" -ForegroundColor Green
Write-Host ""
Write-Host "📱 ACCESO MÓVIL:" -ForegroundColor Cyan
Write-Host "   Ahora puedes acceder desde cualquier dispositivo" -ForegroundColor White
Write-Host "   usando https://$fullDomain" -ForegroundColor Green
Write-Host ""
Write-Host "🔧 COMANDOS ÚTILES:" -ForegroundColor Cyan
Write-Host "   Ver tunnels:     cloudflared tunnel list" -ForegroundColor White
Write-Host "   Ver logs:        cloudflared tunnel --config cloudflare-tunnel.yml run" -ForegroundColor White
Write-Host "   Detener tunnel:  Ctrl+C en la ventana del tunnel" -ForegroundColor White
Write-Host ""
Write-Host "========================================" -ForegroundColor Green