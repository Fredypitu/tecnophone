param(
    [Parameter(Mandatory=$true)]
    [string]$RailwayUrl
)

Write-Host "Convirtiendo Connection String..." -ForegroundColor Cyan
Write-Host ""

$pattern = 'postgresql://([^:]+):([^@]+)@([^:]+):(\d+)/(.+)'

if ($RailwayUrl -match $pattern) {

    $user = $matches[1]
    $pass = $matches[2]
    $dbHost = $matches[3]
    $port = $matches[4]
    $db   = $matches[5]

    $dotnetFormat = "Host=$($dbHost);Port=$($port);Database=$($db);Username=$($user);Password=$($pass);SSL Mode=Require;Trust Server Certificate=true"

    Write-Host "Conversión exitosa!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Connection String para .NET:" -ForegroundColor Yellow
    Write-Host $dotnetFormat -ForegroundColor White
    Write-Host ""

    try {
        $dotnetFormat | Set-Clipboard
        Write-Host "Copiado al portapapeles!" -ForegroundColor Green
    }
    catch {
        Write-Host "No se pudo copiar automáticamente." -ForegroundColor Yellow
    }

    Write-Host ""
    Write-Host "Componentes detectados:" -ForegroundColor Cyan
    Write-Host "Host:     $host"
    Write-Host "Port:     $port"
    Write-Host "Database: $db"
    Write-Host "Username: $user"
    Write-Host "Password: $pass"
}
else {
    Write-Host ""
    Write-Host "Error: Formato inválido." -ForegroundColor Red
    Write-Host ""
    Write-Host "Formato esperado:"
    Write-Host "postgresql://usuario:password@host:puerto/database"
    exit 1
}
