# Script para verificar la configuración de Railway
# Uso: .\verify-railway-config.ps1

Write-Host "Verificando Configuración de Railway..." -ForegroundColor Cyan
Write-Host ""

# Función para verificar variable de entorno
function Test-EnvVar {
    param([string]$Name, [string]$ExpectedValue = "", [bool]$Required = $true)
    
    $value = [Environment]::GetEnvironmentVariable($Name)
    
    if ([string]::IsNullOrWhiteSpace($value)) {
        if ($Required) {
            Write-Host "$Name - NO CONFIGURADA (REQUERIDA)" -ForegroundColor Red
            return $false
        } else {
            Write-Host " $Name - No configurada (opcional)" -ForegroundColor Yellow
            return $true
        }
    } else {
        if ($ExpectedValue -and $value -ne $ExpectedValue) {
            Write-Host "$Name - Valor inesperado" -ForegroundColor Yellow
            Write-Host "   Esperado: $ExpectedValue" -ForegroundColor Gray
            Write-Host "   Actual: $value" -ForegroundColor Gray
            return $false
        } else {
            # Enmascarar valores sensibles
            $displayValue = $value
            if ($Name -like "*Password*" -or $Name -like "*Secret*" -or $Name -like "*Connection*") {
                $displayValue = "***" + $value.Substring([Math]::Max(0, $value.Length - 10))
            }
            Write-Host "$Name - Configurada" -ForegroundColor Green
            Write-Host "   Valor: $displayValue" -ForegroundColor Gray
            return $true
        }
    }
}

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "📋 VARIABLES DE ENTORNO REQUERIDAS" -ForegroundColor Cyan
Write-Host ""

$allOk = $true

# Variables críticas
$allOk = (Test-EnvVar "ASPNETCORE_ENVIRONMENT" "Production") -and $allOk
$allOk = (Test-EnvVar "DatabaseProvider" "PostgreSQL") -and $allOk

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "🗄️  CONEXIÓN A BASE DE DATOS" -ForegroundColor Cyan
Write-Host ""

# Verificar connection string (una de las dos debe existir)
$hasConnectionString = Test-EnvVar "ConnectionStrings__DefaultConnection" "" $false
$hasDatabaseUrl = Test-EnvVar "DATABASE_URL" "" $false

if (-not $hasConnectionString -and -not $hasDatabaseUrl) {
    Write-Host "❌ ERROR: No hay connection string configurada" -ForegroundColor Red
    Write-Host "   Debes configurar una de estas variables:" -ForegroundColor Yellow
    Write-Host "   - DATABASE_URL (automática de Railway)" -ForegroundColor Gray
    Write-Host "   - ConnectionStrings__DefaultConnection (manual)" -ForegroundColor Gray
    $allOk = $false
} else {
    Write-Host "✅ Connection string encontrada" -ForegroundColor Green
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "🔒 CONFIGURACIÓN DE CORS" -ForegroundColor Cyan
Write-Host ""

$allOk = (Test-EnvVar "AllowedOrigins__0" "https://tecnophone-d871f.web.app") -and $allOk
$allOk = (Test-EnvVar "AllowedOrigins__1" "https://tecnophone-d871f.firebaseapp.com") -and $allOk

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "🔐 CONFIGURACIÓN DE JWT" -ForegroundColor Cyan
Write-Host ""

$allOk = (Test-EnvVar "Jwt__Issuer" "https://securetoken.google.com/tecnophone-d871f") -and $allOk
$allOk = (Test-EnvVar "Jwt__Audience" "tecnophone-d871f") -and $allOk
$allOk = (Test-EnvVar "Jwt__SecretKey") -and $allOk

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "📊 RESUMEN" -ForegroundColor Cyan
Write-Host ""

if ($allOk) {
    Write-Host "🎉 ¡Todas las variables están configuradas correctamente!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Próximos pasos:" -ForegroundColor Yellow
    Write-Host "1. Commit y push del código actualizado" -ForegroundColor White
    Write-Host "2. Railway redesplega automáticamente" -ForegroundColor White
    Write-Host "3. Verifica los logs en Railway" -ForegroundColor White
    Write-Host "4. Prueba el health check" -ForegroundColor White
} else {
    Write-Host "⚠️  Hay problemas con la configuración" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Acciones requeridas:" -ForegroundColor Yellow
    Write-Host "1. Ve a Railway Dashboard" -ForegroundColor White
    Write-Host "2. Selecciona tu proyecto" -ForegroundColor White
    Write-Host "3. Click en el servicio Backend" -ForegroundColor White
    Write-Host "4. Ve a la pestaña Variables" -ForegroundColor White
    Write-Host "5. Configura las variables marcadas con ❌" -ForegroundColor White
    Write-Host ""
    Write-Host "Ver guía completa en: RAILWAY_CONFIGURACION.md" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host ""
Write-Host "💡 Nota: Este script verifica variables LOCALES" -ForegroundColor Yellow
Write-Host "   Las variables de Railway se configuran en el dashboard" -ForegroundColor Yellow
Write-Host "   Este script es solo para referencia" -ForegroundColor Yellow
Write-Host ""
