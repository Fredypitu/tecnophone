# CONFIGURADOR TECNOPHONE SIMPLE
Write-Host "CONFIGURANDO TECNOPHONE..." -ForegroundColor Green

$scriptPath = (Get-Location).Path
$profilePath = $PROFILE

Write-Host "Ruta del proyecto: $scriptPath" -ForegroundColor Cyan

# Crear aliases en la sesion actual
Set-Alias -Name "tech" -Value "$scriptPath\tech-simple.ps1"

function global:tech-start { & "$scriptPath\tech-simple.ps1" start }
function global:tech-stop { & "$scriptPath\tech-simple.ps1" stop }
function global:tech-rebuild { & "$scriptPath\tech-simple.ps1" rebuild }
function global:tech-test { & "$scriptPath\tech-simple.ps1" test }
function global:tech-full { & "$scriptPath\tech-simple.ps1" full }
function global:tech-status { docker ps --format "table {{.Names}}\t{{.Status}}" | Select-String "tecnophone" }
function global:tech-logs { param([string]$service = "backend") docker logs "tecnophone-$service-local" -f }

Write-Host "Aliases cargados en sesion actual" -ForegroundColor Green

# Agregar al perfil para futuras sesiones
$aliasContent = @"

# TECNOPHONE ALIASES
Set-Alias -Name "tech" -Value "$scriptPath\tech-simple.ps1"
function tech-start { & "$scriptPath\tech-simple.ps1" start }
function tech-stop { & "$scriptPath\tech-simple.ps1" stop }
function tech-rebuild { & "$scriptPath\tech-simple.ps1" rebuild }
function tech-test { & "$scriptPath\tech-simple.ps1" test }
function tech-full { & "$scriptPath\tech-simple.ps1" full }
function tech-status { docker ps --format "table {{.Names}}\t{{.Status}}" | Select-String "tecnophone" }
function tech-logs { param([string]`$service = "backend") docker logs "tecnophone-`$service-local" -f }
Write-Host "Tecnophone aliases cargados!" -ForegroundColor Green
"@

# Crear perfil si no existe
if (!(Test-Path $profilePath)) {
    $profileDir = Split-Path $profilePath -Parent
    if (!(Test-Path $profileDir)) {
        New-Item -Path $profileDir -ItemType Directory -Force | Out-Null
    }
    New-Item -Path $profilePath -ItemType File -Force | Out-Null
    Write-Host "Perfil creado" -ForegroundColor Green
}

# Verificar si ya existen aliases
$currentProfile = Get-Content $profilePath -Raw -ErrorAction SilentlyContinue
if ($currentProfile -and $currentProfile -match "TECNOPHONE ALIASES") {
    Write-Host "Aliases ya existen en el perfil" -ForegroundColor Yellow
} else {
    Add-Content -Path $profilePath -Value $aliasContent -Encoding UTF8
    Write-Host "Aliases agregados al perfil" -ForegroundColor Green
}

Write-Host ""
Write-Host "TECNOPHONE CONFIGURADO!" -ForegroundColor Green
Write-Host "======================" -ForegroundColor Green
Write-Host ""
Write-Host "COMANDOS DISPONIBLES:" -ForegroundColor Cyan
Write-Host "  tech              - Proceso completo" -ForegroundColor White
Write-Host "  tech-start        - Iniciar contenedores" -ForegroundColor White
Write-Host "  tech-stop         - Detener contenedores" -ForegroundColor White
Write-Host "  tech-rebuild      - Reconstruir todo" -ForegroundColor White
Write-Host "  tech-test         - Solo tests" -ForegroundColor White
Write-Host "  tech-status       - Ver contenedores" -ForegroundColor White
Write-Host "  tech-logs         - Ver logs" -ForegroundColor White
Write-Host ""
Write-Host "PRUEBA AHORA:" -ForegroundColor Cyan
Write-Host "  tech-test         # Verificar sistema" -ForegroundColor White
Write-Host "  tech              # Proceso completo" -ForegroundColor White