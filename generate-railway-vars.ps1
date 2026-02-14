# Script para generar comandos de Railway CLI
# Uso: .\generate-railway-vars.ps1

Write-Host "🚂 Generador de Variables para Railway" -ForegroundColor Cyan
Write-Host ""

Write-Host "Este script genera los comandos para configurar Railway." -ForegroundColor Yellow
Write-Host "Puedes usar Railway CLI o configurar manualmente en el dashboard." -ForegroundColor Yellow
Write-Host ""

# Solicitar información
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "📝 Información Requerida" -ForegroundColor Cyan
Write-Host ""

# Generar JWT Secret Key
$jwtSecret = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 64 | ForEach-Object {[char]$_})

Write-Host "✅ JWT Secret Key generada automáticamente" -ForegroundColor Green
Write-Host ""

# Preguntar por DATABASE_URL
Write-Host "¿Tienes el DATABASE_URL de Railway?" -ForegroundColor Yellow
Write-Host "1. Sí, lo tengo" -ForegroundColor White
Write-Host "2. No, lo obtendré del dashboard" -ForegroundColor White
$choice = Read-Host "Selecciona (1 o 2)"

$databaseUrl = ""
$connectionString = ""

if ($choice -eq "1") {
    Write-Host ""
    Write-Host "Pega el DATABASE_URL de Railway:" -ForegroundColor Yellow
    Write-Host "(Ejemplo: postgresql://postgres:abc123@containers-us-west-123.railway.app:5432/railway)" -ForegroundColor Gray
    $databaseUrl = Read-Host "DATABASE_URL"
    
    # Convertir a formato .NET
    if ($databaseUrl -match 'postgresql://([^:]+):([^@]+)@([^:]+):(\d+)/(.+)') {
        $user = $matches[1]
        $pass = $matches[2]
        $host = $matches[3]
        $port = $matches[4]
        $db = $matches[5]
        
        $connectionString = "Host=$host;Port=$port;Database=$db;Username=$user;Password=$pass;SSL Mode=Require;Trust Server Certificate=true"
        Write-Host "✅ Connection string convertido" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "📋 OPCIÓN 1: Configuración Manual en Dashboard" -ForegroundColor Cyan
Write-Host ""

Write-Host "Ve a: https://railway.app/dashboard" -ForegroundColor White
Write-Host "Selecciona tu proyecto → Backend → Variables" -ForegroundColor White
Write-Host ""
Write-Host "Agrega estas variables una por una:" -ForegroundColor Yellow
Write-Host ""

$variables = @(
    @{Name="ASPNETCORE_ENVIRONMENT"; Value="Production"},
    @{Name="DatabaseProvider"; Value="PostgreSQL"},
    @{Name="AllowedOrigins__0"; Value="https://tecnophone-d871f.web.app"},
    @{Name="AllowedOrigins__1"; Value="https://tecnophone-d871f.firebaseapp.com"},
    @{Name="Jwt__Issuer"; Value="https://securetoken.google.com/tecnophone-d871f"},
    @{Name="Jwt__Audience"; Value="tecnophone-d871f"},
    @{Name="Jwt__SecretKey"; Value=$jwtSecret}
)

if ($connectionString) {
    $variables += @{Name="ConnectionStrings__DefaultConnection"; Value=$connectionString}
}

foreach ($var in $variables) {
    Write-Host "Variable: $($var.Name)" -ForegroundColor Cyan
    Write-Host "Valor: $($var.Value)" -ForegroundColor White
    Write-Host ""
}

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "📋 OPCIÓN 2: Railway CLI (Avanzado)" -ForegroundColor Cyan
Write-Host ""

Write-Host "Si tienes Railway CLI instalado, ejecuta estos comandos:" -ForegroundColor Yellow
Write-Host ""

foreach ($var in $variables) {
    Write-Host "railway variables set $($var.Name)=`"$($var.Value)`"" -ForegroundColor White
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "📋 OPCIÓN 3: Archivo .env para Referencia" -ForegroundColor Cyan
Write-Host ""

$envContent = @"
# Railway Environment Variables
# Copia estas variables al dashboard de Railway

ASPNETCORE_ENVIRONMENT=Production
DatabaseProvider=PostgreSQL
AllowedOrigins__0=https://tecnophone-d871f.web.app
AllowedOrigins__1=https://tecnophone-d871f.firebaseapp.com
Jwt__Issuer=https://securetoken.google.com/tecnophone-d871f
Jwt__Audience=tecnophone-d871f
Jwt__SecretKey=$jwtSecret
"@

if ($connectionString) {
    $envContent += "`nConnectionStrings__DefaultConnection=$connectionString"
}

$envContent | Out-File -FilePath "railway-vars.env" -Encoding UTF8

Write-Host "✅ Archivo 'railway-vars.env' creado" -ForegroundColor Green
Write-Host "   Puedes usar este archivo como referencia" -ForegroundColor Gray
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "⚠️  IMPORTANTE" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Si NO configuraste DATABASE_URL:" -ForegroundColor White
Write-Host "   - Ve al servicio PostgreSQL en Railway" -ForegroundColor Gray
Write-Host "   - Copia el DATABASE_URL" -ForegroundColor Gray
Write-Host "   - Ejecuta: .\convert-connection-string.ps1 `"[DATABASE_URL]`"" -ForegroundColor Gray
Write-Host "   - Agrega el resultado como ConnectionStrings__DefaultConnection" -ForegroundColor Gray
Write-Host ""
Write-Host "2. O mejor aún:" -ForegroundColor White
Write-Host "   - Asegúrate de que Backend está conectado a PostgreSQL" -ForegroundColor Gray
Write-Host "   - Railway agregará DATABASE_URL automáticamente" -ForegroundColor Gray
Write-Host "   - El código lo leerá y convertirá automáticamente" -ForegroundColor Gray
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "✅ Próximos Pasos" -ForegroundColor Green
Write-Host ""
Write-Host "1. Configura las variables en Railway (Opción 1 recomendada)" -ForegroundColor White
Write-Host "2. Commit y push del código actualizado:" -ForegroundColor White
Write-Host "   git add ." -ForegroundColor Gray
Write-Host "   git commit -m `"Fix Railway configuration`"" -ForegroundColor Gray
Write-Host "   git push origin main" -ForegroundColor Gray
Write-Host "3. Espera el redespliegue (2-3 minutos)" -ForegroundColor White
Write-Host "4. Verifica los logs en Railway" -ForegroundColor White
Write-Host "5. Prueba: https://tu-backend.railway.app/health" -ForegroundColor White
Write-Host ""
