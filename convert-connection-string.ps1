# Script para convertir Railway PostgreSQL URL a formato .NET
# Uso: .\convert-connection-string.ps1 "postgresql://user:pass@host:port/db"

param(
    [Parameter(Mandatory=$true)]
    [string]$RailwayUrl
)

Write-Host "Convirtiendo Connection String..." -ForegroundColor Cyan
Write-Host ""

if ($RailwayUrl -match 'postgresql://([^:]+):([^@]+)@([^:]+):(\d+)/(.+)') {
    $user = $matches[1]
    $pass = $matches[2]
    $host = $matches[3]
    $port = $matches[4]
    $db = $matches[5]
    
    $dotnetFormat = "Host=$host;Port=$port;Database=$db;Username=$user;Password=$pass;SSL Mode=Require"
    
    Write-Host "Conversión exitosa!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Connection String para .NET:" -ForegroundColor Yellow
    Write-Host $dotnetFormat -ForegroundColor White
    Write-Host ""
    
    # Copiar al portapapeles
    try {
        $dotnetFormat | Set-Clipboard
        Write-Host "📎 ¡Copiado al portapapeles!" -ForegroundColor Green
    } catch {
        Write-Host "No se pudo copiar al portapapeles automáticamente" -ForegroundColor Yellow
    }
    
    Write-Host ""
    Write-Host "Componentes:" -ForegroundColor Cyan
    Write-Host "   Host:     $host" -ForegroundColor White
    Write-Host "   Port:     $port" -ForegroundColor White
    Write-Host "   Database: $db" -ForegroundColor White
    Write-Host "   Username: $user" -ForegroundColor White
    Write-Host "   Password: $pass" -ForegroundColor White
    Write-Host ""
    
} else {
    Write-Host "Error: Formato de URL inválido" -ForegroundColor Red
    Write-Host ""
    Write-Host "Formato esperado:" -ForegroundColor Yellow
    Write-Host "postgresql://usuario:contraseña@host:puerto/database" -ForegroundColor White
    Write-Host ""
    Write-Host "Ejemplo:" -ForegroundColor Yellow
    Write-Host "postgresql://postgres:abc123@containers-us-west-123.railway.app:5432/railway" -ForegroundColor White
    Write-Host ""
    exit 1
}
