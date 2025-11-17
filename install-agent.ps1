# INSTALADOR DEL AGENTE TECNOPHONE
Write-Host "INSTALANDO AGENTE TECNOPHONE..." -ForegroundColor Green

$scriptPath = $PSScriptRoot

# Crear aliases en el perfil de PowerShell
$profilePath = $PROFILE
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
    New-Item -Path $profilePath -ItemType File -Force | Out-Null
    Write-Host "Perfil de PowerShell creado" -ForegroundColor Green
}

# Agregar aliases si no existen
$currentProfile = Get-Content $profilePath -Raw -ErrorAction SilentlyContinue
if ($currentProfile -notmatch "TECNOPHONE ALIASES") {
    Add-Content -Path $profilePath -Value $aliasContent
    Write-Host "Aliases agregados al perfil" -ForegroundColor Green
} else {
    Write-Host "Aliases ya existen" -ForegroundColor Yellow
}

# Crear accesos directos en el escritorio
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
        $Shortcut.Arguments = "-File `"$scriptPath\tech-simple.ps1`" $($shortcut.Args)"
        $Shortcut.WorkingDirectory = $scriptPath
        $Shortcut.Save()
        Write-Host "Acceso directo creado: $($shortcut.Name)" -ForegroundColor Green
    } catch {
        Write-Host "No se pudo crear acceso directo: $($shortcut.Name)" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "AGENTE TECNOPHONE INSTALADO!" -ForegroundColor Green
Write-Host "============================" -ForegroundColor Green
Write-Host ""
Write-Host "COMANDOS DISPONIBLES:" -ForegroundColor Cyan
Write-Host "  tech              - Proceso completo" -ForegroundColor White
Write-Host "  tech-start        - Iniciar contenedores" -ForegroundColor White
Write-Host "  tech-stop         - Detener contenedores" -ForegroundColor White
Write-Host "  tech-rebuild      - Reconstruir todo" -ForegroundColor White
Write-Host "  tech-test         - Solo tests" -ForegroundColor White
Write-Host "  tech-full         - Proceso completo" -ForegroundColor White
Write-Host "  tech-status       - Ver contenedores" -ForegroundColor White
Write-Host "  tech-logs         - Ver logs" -ForegroundColor White
Write-Host ""
Write-Host "PARA USAR:" -ForegroundColor Cyan
Write-Host "1. Reinicia PowerShell o ejecuta: . `$PROFILE" -ForegroundColor White
Write-Host "2. Usa cualquier comando tech-*" -ForegroundColor White
Write-Host "3. O usa los accesos directos del escritorio" -ForegroundColor White
Write-Host ""
Write-Host "EJEMPLO:" -ForegroundColor Cyan
Write-Host "  tech              # Un comando hace todo!" -ForegroundColor White