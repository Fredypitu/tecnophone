# 🤖 CONFIGURACIÓN DEL AGENTE TECNOPHONE
# Configura tareas programadas y aliases para automatización completa

param(
    [switch]$Install,
    [switch]$Uninstall,
    [switch]$Status
)

$AgentName = "TecnophoneAgent"
$ScriptPath = $PSScriptRoot

function Install-TecnophoneAgent {
    Write-Host "🤖 Instalando Agente Tecnophone..." -ForegroundColor Green
    
    # 1. Crear alias globales
    Write-Host "📝 Configurando aliases..." -ForegroundColor Cyan
    
    $profilePath = $PROFILE
    $aliasContent = @"

# 🚀 TECNOPHONE ALIASES - Auto-generado
Set-Alias -Name "tech" -Value "$ScriptPath\tecnophone-auto.ps1"
Set-Alias -Name "tech-monitor" -Value "$ScriptPath\tecnophone-monitor.ps1"
Set-Alias -Name "tech-full" -Value "$ScriptPath\tecnophone-auto.ps1"

function tech-start { & "$ScriptPath\tecnophone-auto.ps1" start }
function tech-stop { & "$ScriptPath\tecnophone-auto.ps1" stop }
function tech-rebuild { & "$ScriptPath\tecnophone-auto.ps1" rebuild }
function tech-test { & "$ScriptPath\tecnophone-auto.ps1" test }
function tech-status { docker ps --format "table {{.Names}}\t{{.Status}}" | Select-String "tecnophone" }
function tech-logs { param([string]`$service = "backend") docker logs "tecnophone-`$service-local" -f }
function tech-quick { & "$ScriptPath\tecnophone-auto.ps1" full -SkipBuild }

Write-Host "🚀 Tecnophone aliases cargados!" -ForegroundColor Green
"@

    # Crear perfil si no existe
    if (!(Test-Path $profilePath)) {
        New-Item -Path $profilePath -ItemType File -Force | Out-Null
    }
    
    # Agregar aliases si no existen
    $currentProfile = Get-Content $profilePath -Raw -ErrorAction SilentlyContinue
    if ($currentProfile -notmatch "TECNOPHONE ALIASES") {
        Add-Content -Path $profilePath -Value $aliasContent
        Write-Host "✅ Aliases agregados a $profilePath" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Aliases ya existen en el perfil" -ForegroundColor Yellow
    }
    
    # 2. Crear tarea programada para monitoreo (opcional)
    Write-Host "📅 Configurando tarea programada..." -ForegroundColor Cyan
    
    try {
        $taskExists = Get-ScheduledTask -TaskName $AgentName -ErrorAction SilentlyContinue
        if (!$taskExists) {
            $action = New-ScheduledTaskAction -Execute "PowerShell.exe" -Argument "-File `"$ScriptPath\tecnophone-monitor.ps1`" -IntervalSeconds 60 -AutoFix"
            $trigger = New-ScheduledTaskTrigger -AtStartup
            $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
            $principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType Interactive
            
            Register-ScheduledTask -TaskName $AgentName -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Description "Tecnophone Auto-Monitor" | Out-Null
            Write-Host "✅ Tarea programada creada: $AgentName" -ForegroundColor Green
        } else {
            Write-Host "⚠️  Tarea programada ya existe" -ForegroundColor Yellow
        }
    } catch {
        Write-Host "⚠️  No se pudo crear tarea programada: $($_.Exception.Message)" -ForegroundColor Yellow
    }
    
    # 3. Crear accesos directos en el escritorio
    Write-Host "🖥️  Creando accesos directos..." -ForegroundColor Cyan
    
    $desktopPath = [Environment]::GetFolderPath("Desktop")
    $shortcuts = @(
        @{ Name = "Tecnophone Full Auto"; Script = "tecnophone-auto.ps1"; Args = "full" },
        @{ Name = "Tecnophone Monitor"; Script = "tecnophone-monitor.ps1"; Args = "" },
        @{ Name = "Tecnophone Quick Test"; Script = "tecnophone-auto.ps1"; Args = "test" }
    )
    
    foreach ($shortcut in $shortcuts) {
        $shortcutPath = Join-Path $desktopPath "$($shortcut.Name).lnk"
        $WScriptShell = New-Object -ComObject WScript.Shell
        $Shortcut = $WScriptShell.CreateShortcut($shortcutPath)
        $Shortcut.TargetPath = "PowerShell.exe"
        $Shortcut.Arguments = "-File `"$ScriptPath\$($shortcut.Script)`" $($shortcut.Args)"
        $Shortcut.WorkingDirectory = $ScriptPath
        $Shortcut.IconLocation = "PowerShell.exe,0"
        $Shortcut.Save()
        Write-Host "✅ Acceso directo creado: $($shortcut.Name)" -ForegroundColor Green
    }
    
    # 4. Crear archivo de configuración
    $configFile = Join-Path $ScriptPath "tecnophone-agent.config"
    $config = @{
        InstallDate = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
        Version = "1.0"
        ScriptPath = $ScriptPath
        ProfilePath = $profilePath
        AgentName = $AgentName
    }
    
    $config | ConvertTo-Json | Out-File -FilePath $configFile -Encoding UTF8
    Write-Host "✅ Configuración guardada en: $configFile" -ForegroundColor Green
    
    Write-Host "`n🎉 ¡AGENTE TECNOPHONE INSTALADO!" -ForegroundColor Green
    Write-Host "===============================`n" -ForegroundColor Green
    
    Write-Host "🚀 COMANDOS DISPONIBLES:" -ForegroundColor Cyan
    Write-Host "  tech              - Automatización completa" -ForegroundColor White
    Write-Host "  tech-start        - Iniciar contenedores" -ForegroundColor White
    Write-Host "  tech-stop         - Detener contenedores" -ForegroundColor White
    Write-Host "  tech-rebuild      - Reconstruir todo" -ForegroundColor White
    Write-Host "  tech-test         - Solo ejecutar tests" -ForegroundColor White
    Write-Host "  tech-monitor      - Monitoreo en tiempo real" -ForegroundColor White
    Write-Host "  tech-status       - Ver estado de contenedores" -ForegroundColor White
    Write-Host "  tech-logs         - Ver logs (backend por defecto)" -ForegroundColor White
    Write-Host "  tech-quick        - Test rápido sin rebuild" -ForegroundColor White
    
    Write-Host "`n📋 PARA USAR:" -ForegroundColor Cyan
    Write-Host "1. Reinicia PowerShell o ejecuta: . `$PROFILE" -ForegroundColor White
    Write-Host "2. Usa cualquier comando 'tech-*'" -ForegroundColor White
    Write-Host "3. O usa los accesos directos del escritorio" -ForegroundColor White
    
    Write-Host "`n🔍 MONITOREO AUTOMÁTICO:" -ForegroundColor Cyan
    Write-Host "- Tarea programada creada para monitoreo al inicio" -ForegroundColor White
    Write-Host "- Ejecuta: tech-monitor para monitoreo manual" -ForegroundColor White
}

function Uninstall-TecnophoneAgent {
    Write-Host "🗑️  Desinstalando Agente Tecnophone..." -ForegroundColor Yellow
    
    # Remover tarea programada
    try {
        $task = Get-ScheduledTask -TaskName $AgentName -ErrorAction SilentlyContinue
        if ($task) {
            Unregister-ScheduledTask -TaskName $AgentName -Confirm:$false
            Write-Host "✅ Tarea programada removida" -ForegroundColor Green
        }
    } catch {
        Write-Host "⚠️  Error removiendo tarea programada" -ForegroundColor Yellow
    }
    
    # Remover accesos directos
    $desktopPath = [Environment]::GetFolderPath("Desktop")
    $shortcuts = @("Tecnophone Full Auto.lnk", "Tecnophone Monitor.lnk", "Tecnophone Quick Test.lnk")
    
    foreach ($shortcut in $shortcuts) {
        $shortcutPath = Join-Path $desktopPath $shortcut
        if (Test-Path $shortcutPath) {
            Remove-Item $shortcutPath -Force
            Write-Host "✅ Acceso directo removido: $shortcut" -ForegroundColor Green
        }
    }
    
    # Remover configuración
    $configFile = Join-Path $ScriptPath "tecnophone-agent.config"
    if (Test-Path $configFile) {
        Remove-Item $configFile -Force
        Write-Host "✅ Configuración removida" -ForegroundColor Green
    }
    
    Write-Host "`n⚠️  NOTA: Los aliases en el perfil de PowerShell deben removerse manualmente" -ForegroundColor Yellow
    Write-Host "Archivo: $PROFILE" -ForegroundColor Gray
    
    Write-Host "`n✅ Agente Tecnophone desinstalado" -ForegroundColor Green
}

function Show-AgentStatus {
    Write-Host "🤖 ESTADO DEL AGENTE TECNOPHONE" -ForegroundColor Green
    Write-Host "==============================`n" -ForegroundColor Green
    
    # Verificar configuración
    $configFile = Join-Path $ScriptPath "tecnophone-agent.config"
    if (Test-Path $configFile) {
        $config = Get-Content $configFile | ConvertFrom-Json
        Write-Host "✅ Agente instalado" -ForegroundColor Green
        Write-Host "   Fecha instalación: $($config.InstallDate)" -ForegroundColor Gray
        Write-Host "   Versión: $($config.Version)" -ForegroundColor Gray
    } else {
        Write-Host "❌ Agente no instalado" -ForegroundColor Red
        return
    }
    
    # Verificar tarea programada
    $task = Get-ScheduledTask -TaskName $AgentName -ErrorAction SilentlyContinue
    if ($task) {
        Write-Host "✅ Tarea programada: $($task.State)" -ForegroundColor Green
    } else {
        Write-Host "❌ Tarea programada no encontrada" -ForegroundColor Red
    }
    
    # Verificar aliases
    if (Get-Command "tech" -ErrorAction SilentlyContinue) {
        Write-Host "✅ Aliases cargados" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Aliases no cargados (reinicia PowerShell)" -ForegroundColor Yellow
    }
    
    # Verificar accesos directos
    $desktopPath = [Environment]::GetFolderPath("Desktop")
    $shortcuts = @("Tecnophone Full Auto.lnk", "Tecnophone Monitor.lnk", "Tecnophone Quick Test.lnk")
    $shortcutsFound = 0
    
    foreach ($shortcut in $shortcuts) {
        if (Test-Path (Join-Path $desktopPath $shortcut)) {
            $shortcutsFound++
        }
    }
    
    Write-Host "✅ Accesos directos: $shortcutsFound/$($shortcuts.Count)" -ForegroundColor Green
    
    # Estado del sistema
    Write-Host "`n🔍 ESTADO DEL SISTEMA:" -ForegroundColor Cyan
    try {
        $containers = docker ps --format "{{.Names}}" | Where-Object { $_ -like "*tecnophone*" }
        Write-Host "   Contenedores activos: $($containers.Count)" -ForegroundColor White
        foreach ($container in $containers) {
            Write-Host "   - $container" -ForegroundColor Gray
        }
    } catch {
        Write-Host "   ⚠️  Docker no disponible" -ForegroundColor Yellow
    }
}

# Ejecución principal
switch ($true) {
    $Install { Install-TecnophoneAgent }
    $Uninstall { Uninstall-TecnophoneAgent }
    $Status { Show-AgentStatus }
    default {
        Write-Host "🤖 CONFIGURACIÓN DEL AGENTE TECNOPHONE" -ForegroundColor Green
        Write-Host "====================================`n" -ForegroundColor Green
        Write-Host "USO:" -ForegroundColor Cyan
        Write-Host "  .\setup-tecnophone-agent.ps1 -Install    # Instalar agente" -ForegroundColor White
        Write-Host "  .\setup-tecnophone-agent.ps1 -Uninstall  # Desinstalar agente" -ForegroundColor White
        Write-Host "  .\setup-tecnophone-agent.ps1 -Status     # Ver estado" -ForegroundColor White
        Write-Host ""
        Write-Host "El agente incluye:" -ForegroundColor Cyan
        Write-Host "  - Aliases de comandos (tech, tech-start, etc.)" -ForegroundColor White
        Write-Host "  - Tarea programada para monitoreo" -ForegroundColor White
        Write-Host "  - Accesos directos en el escritorio" -ForegroundColor White
        Write-Host "  - Automatización completa del sistema" -ForegroundColor White
    }
}