# CONFIGURADOR TECNOPHONE - INSTALACION CORRECTA
Write-Host "🚀 CONFIGURANDO TECNOPHONE..." -ForegroundColor Green

$scriptPath = (Get-Location).Path
$profilePath = $PROFILE

Write-Host "Ruta del proyecto: $scriptPath" -ForegroundColor Cyan
Write-Host "Perfil PowerShell: $profilePath" -ForegroundColor Cyan

# Crear el contenido de los aliases
$aliasContent = @"

# ========================================
# TECNOPHONE ALIASES - Auto-generado
# ========================================
Set-Alias -Name "tech" -Value "$scriptPath\tech-simple.ps1"

function tech-start { & "$scriptPath\tech-simple.ps1" start }
function tech-stop { & "$scriptPath\tech-simple.ps1" stop }
function tech-rebuild { & "$scriptPath\tech-simple.ps1" rebuild }
function tech-test { & "$scriptPath\tech-simple.ps1" test }
function tech-full { & "$scriptPath\tech-simple.ps1" full }
function tech-status { 
    docker ps --format "table {{.Names}}\t{{.Status}}" | Select-String "tecnophone" 
}
function tech-logs { 
    param([string]`$service = "backend") 
    docker logs "tecnophone-`$service-local" -f 
}

Write-Host "✅ Tecnophone aliases cargados!" -ForegroundColor Green
# ========================================
"@

# Crear directorio del perfil si no existe
$profileDir = Split-Path $profilePath -Parent
if (!(Test-Path $profileDir)) {
    New-Item -Path $profileDir -ItemType Directory -Force | Out-Null
    Write-Host "✅ Directorio del perfil creado" -ForegroundColor Green
}

# Crear archivo de perfil si no existe
if (!(Test-Path $profilePath)) {
    New-Item -Path $profilePath -ItemType File -Force | Out-Null
    Write-Host "✅ Archivo de perfil creado" -ForegroundColor Green
}

# Leer contenido actual del perfil
$currentProfile = ""
if (Test-Path $profilePath) {
    $currentProfile = Get-Content $profilePath -Raw -ErrorAction SilentlyContinue
    if ($currentProfile -eq $null) { $currentProfile = "" }
}

# Verificar si ya existen los aliases
if ($currentProfile -match "TECNOPHONE ALIASES") {
    Write-Host "⚠️  Los aliases ya existen en el perfil" -ForegroundColor Yellow
    Write-Host "¿Quieres reemplazarlos? (S/N)" -ForegroundColor Yellow
    $response = Read-Host
    
    if ($response -match "^[SsYy]") {
        # Remover aliases existentes
        $newProfile = $currentProfile -replace "# ========================================\s*# TECNOPHONE ALIASES.*?# ========================================\s*", ""
        $newProfile += $aliasContent
        Set-Content -Path $profilePath -Value $newProfile -Encoding UTF8
        Write-Host "✅ Aliases actualizados en el perfil" -ForegroundColor Green
    } else {
        Write-Host "⏭️  Manteniendo aliases existentes" -ForegroundColor Yellow
    }
} else {
    # Agregar aliases al perfil
    Add-Content -Path $profilePath -Value $aliasContent -Encoding UTF8
    Write-Host "✅ Aliases agregados al perfil" -ForegroundColor Green
}

# Cargar aliases en la sesión actual
Write-Host "🔄 Cargando aliases en la sesión actual..." -ForegroundColor Cyan

Set-Alias -Name "tech" -Value "$scriptPath\tech-simple.ps1"

function global:tech-start { & "$scriptPath\tech-simple.ps1" start }
function global:tech-stop { & "$scriptPath\tech-simple.ps1" stop }
function global:tech-rebuild { & "$scriptPath\tech-simple.ps1" rebuild }
function global:tech-test { & "$scriptPath\tech-simple.ps1" test }
function global:tech-full { & "$scriptPath\tech-simple.ps1" full }
function global:tech-status { 
    docker ps --format "table {{.Names}}\t{{.Status}}" | Select-String "tecnophone" 
}
function global:tech-logs { 
    param([string]$service = "backend") 
    docker logs "tecnophone-$service-local" -f 
}

Write-Host "✅ Aliases cargados en la sesión actual" -ForegroundColor Green

# Crear accesos directos en el escritorio
Write-Host "🖥️  Creando accesos directos..." -ForegroundColor Cyan

$desktopPath = [Environment]::GetFolderPath("Desktop")
$shortcuts = @(
    @{ Name = "Tecnophone Full"; Args = "full" },
    @{ Name = "Tecnophone Test"; Args = "test" },
    @{ Name = "Tecnophone Start"; Args = "start" }
)

foreach ($shortcut in $shortcuts) {
    $shortcutPath = Join-Path $desktopPath "$($shortcut.Name).lnk"
    try {
        $WScriptShell = New-Object -ComObject WScript.Shell
        $Shortcut = $WScriptShell.CreateShortcut($shortcutPath)
        $Shortcut.TargetPath = "PowerShell.exe"
        $Shortcut.Arguments = "-NoExit -Command `"Set-Location '$scriptPath'; & '.\tech-simple.ps1' $($shortcut.Args)`""
        $Shortcut.WorkingDirectory = $scriptPath
        $Shortcut.Description = "Tecnophone $($shortcut.Args)"
        $Shortcut.Save()
        Write-Host "✅ Acceso directo: $($shortcut.Name)" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  No se pudo crear: $($shortcut.Name)" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "🎉 ¡TECNOPHONE CONFIGURADO CORRECTAMENTE!" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""
Write-Host "✅ COMANDOS DISPONIBLES AHORA:" -ForegroundColor Cyan
Write-Host "  tech              - Proceso completo" -ForegroundColor White
Write-Host "  tech-start        - Iniciar contenedores" -ForegroundColor White
Write-Host "  tech-stop         - Detener contenedores" -ForegroundColor White
Write-Host "  tech-rebuild      - Reconstruir todo" -ForegroundColor White
Write-Host "  tech-test         - Solo tests" -ForegroundColor White
Write-Host "  tech-status       - Ver contenedores" -ForegroundColor White
Write-Host "  tech-logs         - Ver logs" -ForegroundColor White
Write-Host ""
Write-Host "🧪 PRUEBA AHORA:" -ForegroundColor Cyan
Write-Host "  tech-test         # Verificar que todo funciona" -ForegroundColor White
Write-Host "  tech              # Proceso completo" -ForegroundColor White
Write-Host ""
Write-Host "📝 NOTA:" -ForegroundColor Yellow
Write-Host "- Los aliases están cargados en esta sesión" -ForegroundColor White
Write-Host "- En futuras sesiones se cargarán automáticamente" -ForegroundColor White
Write-Host "- Los accesos directos están en tu escritorio" -ForegroundColor White