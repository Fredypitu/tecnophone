# Script de Testing ABM Clientes y Ordenes
$baseUrl = "http://localhost:5000/api"
$ErrorActionPreference = "Continue"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  TESTING ABM CLIENTES Y ORDENES" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar que el backend este corriendo
Write-Host "1. Verificando Backend..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "http://localhost:5000/health" -Method Get
    Write-Host "   OK: Backend respondiendo - $($health.status)" -ForegroundColor Green
} catch {
    Write-Host "   ERROR: Backend no responde" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Generar timestamp para DNIs unicos
$timestamp = Get-Date -Format "HHmmss"

# Array para almacenar IDs de clientes creados
$clienteIds = @()

# ========================================
# TESTING CLIENTES
# ========================================
Write-Host "2. Testing ABM Clientes..." -ForegroundColor Yellow
Write-Host ""

# Crear 10 clientes con DNIs unicos
$clientes = @(
    @{ Nombre="Juan"; Apellido="Perez"; Telefono="1122334455"; Email="juan.perez$timestamp@mail.com"; Dni="10$timestamp"; Direccion="Calle Falsa 123" },
    @{ Nombre="Maria"; Apellido="Gonzalez"; Telefono="1133445566"; Email="maria.gonzalez$timestamp@mail.com"; Dni="11$timestamp"; Direccion="Av. Siempre Viva 456" },
    @{ Nombre="Carlos"; Apellido="Rodriguez"; Telefono="1144556677"; Email="carlos.rodriguez$timestamp@mail.com"; Dni="12$timestamp"; Direccion="Calle Luna 789" },
    @{ Nombre="Ana"; Apellido="Martinez"; Telefono="1155667788"; Email="ana.martinez$timestamp@mail.com"; Dni="13$timestamp"; Direccion="Av. Sol 321" },
    @{ Nombre="Luis"; Apellido="Lopez"; Telefono="1166778899"; Email="luis.lopez$timestamp@mail.com"; Dni="14$timestamp"; Direccion="Calle Estrella 654" },
    @{ Nombre="Sofia"; Apellido="Fernandez"; Telefono="1177889900"; Email="sofia.fernandez$timestamp@mail.com"; Dni="15$timestamp"; Direccion="Av. Cometa 987" },
    @{ Nombre="Diego"; Apellido="Garcia"; Telefono="1188990011"; Email="diego.garcia$timestamp@mail.com"; Dni="16$timestamp"; Direccion="Calle Planeta 147" },
    @{ Nombre="Laura"; Apellido="Sanchez"; Telefono="1199001122"; Email="laura.sanchez$timestamp@mail.com"; Dni="17$timestamp"; Direccion="Av. Galaxia 258" },
    @{ Nombre="Pablo"; Apellido="Ramirez"; Telefono="1100112233"; Email="pablo.ramirez$timestamp@mail.com"; Dni="18$timestamp"; Direccion="Calle Universo 369" },
    @{ Nombre="Valentina"; Apellido="Torres"; Telefono="1111223344"; Email="valentina.torres$timestamp@mail.com"; Dni="19$timestamp"; Direccion="Av. Cosmos 741" }
)

Write-Host "   Creando 10 clientes..." -ForegroundColor Cyan
$clientesCreados = 0
foreach ($cliente in $clientes) {
    try {
        $body = $cliente | ConvertTo-Json
        $response = Invoke-RestMethod -Uri "$baseUrl/Clientes" -Method Post -Body $body -ContentType "application/json"
        $clienteIds += $response.clienteId
        $clientesCreados++
        Write-Host "      OK: Cliente creado - $($cliente.Nombre) $($cliente.Apellido) (ID: $($response.clienteId), DNI: $($cliente.Dni))" -ForegroundColor Green
    } catch {
        Write-Host "      ERROR: No se pudo crear cliente $($cliente.Nombre) $($cliente.Apellido)" -ForegroundColor Red
        if ($_.ErrorDetails.Message) {
            Write-Host "      Detalle: $($_.ErrorDetails.Message)" -ForegroundColor Red
        } else {
            Write-Host "      Detalle: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}
Write-Host "   Total clientes creados: $clientesCreados/10" -ForegroundColor $(if($clientesCreados -eq 10){"Green"}else{"Yellow"})
Write-Host ""

# Verificar que se crearon los clientes
Write-Host "   Verificando clientes creados..." -ForegroundColor Cyan
try {
    $todosClientes = Invoke-RestMethod -Uri "$baseUrl/Clientes" -Method Get
    Write-Host "      OK: Total de clientes en BD: $($todosClientes.Count)" -ForegroundColor Green
} catch {
    Write-Host "      ERROR: No se pudieron obtener los clientes" -ForegroundColor Red
}
Write-Host ""

# ========================================
# TESTING ORDENES
# ========================================
Write-Host "3. Testing ABM Ordenes..." -ForegroundColor Yellow
Write-Host ""

if ($clienteIds.Count -eq 0) {
    Write-Host "   ERROR: No hay clientes creados para asociar ordenes" -ForegroundColor Red
    Write-Host "   Intentando obtener clientes existentes..." -ForegroundColor Yellow
    try {
        $todosClientes = Invoke-RestMethod -Uri "$baseUrl/Clientes" -Method Get
        if ($todosClientes.Count -gt 0) {
            $clienteIds = $todosClientes | Select-Object -Last 10 | ForEach-Object { $_.clienteId }
            Write-Host "   OK: Se obtuvieron $($clienteIds.Count) clientes existentes" -ForegroundColor Green
        }
    } catch {
        Write-Host "   ERROR: No se pudieron obtener clientes" -ForegroundColor Red
        exit 1
    }
}

Write-Host "   Creando 20 ordenes (2 por cliente: 1 celular + 1 PC)..." -ForegroundColor Cyan
$ordenesCreadas = 0

for ($i = 0; $i -lt [Math]::Min($clienteIds.Count, 10); $i++) {
    $clienteId = $clienteIds[$i]
    
    # Orden de Celular
    $ordenCelular = @{
        ClienteId = $clienteId
        TipoDeOrden = 1  # Celular
        DetalleReparacion = "Reparacion de pantalla"
        Precio = 5000 + ($i * 100)
        Presupuesto = 5500 + ($i * 100)
        Senia = 2000
        NombreMarcaCelular = "Samsung"
        NombreModeloCelular = "Galaxy S21"
        VersionCelular = "Android 12"
        Empresa = "Movistar"
        Pin = "1234"
        Patron = "L"
        Enciende = $true
        Chip = $true
        TarjetaSD = $false
        DiagnosticoCelular = "Pantalla rota, tactil funciona"
    }
    
    try {
        $body = $ordenCelular | ConvertTo-Json
        $response = Invoke-RestMethod -Uri "$baseUrl/OrdenDeReparacion" -Method Post -Body $body -ContentType "application/json"
        $ordenesCreadas++
        Write-Host "      OK: Orden Celular creada para Cliente ID $clienteId (Orden ID: $($response.ordenDeReparacionId))" -ForegroundColor Green
    } catch {
        Write-Host "      ERROR: No se pudo crear orden celular para Cliente ID $clienteId" -ForegroundColor Red
        if ($_.ErrorDetails.Message) {
            Write-Host "      Detalle: $($_.ErrorDetails.Message)" -ForegroundColor Red
        }
    }
    
    # Orden de PC
    $ordenPc = @{
        ClienteId = $clienteId
        TipoDeOrden = 2  # PC
        DetalleReparacion = "Formateo y limpieza"
        Precio = 3000 + ($i * 50)
        Presupuesto = 3500 + ($i * 50)
        Senia = 1500
        NombreMarcaPc = "HP"
        NombreModeloPc = "Pavilion"
        VersionPc = "Windows 11"
        DiagnosticoPc = "Sistema lento, posible virus"
    }
    
    try {
        $body = $ordenPc | ConvertTo-Json
        $response = Invoke-RestMethod -Uri "$baseUrl/OrdenDeReparacion" -Method Post -Body $body -ContentType "application/json"
        $ordenesCreadas++
        Write-Host "      OK: Orden PC creada para Cliente ID $clienteId (Orden ID: $($response.ordenDeReparacionId))" -ForegroundColor Green
    } catch {
        Write-Host "      ERROR: No se pudo crear orden PC para Cliente ID $clienteId" -ForegroundColor Red
        if ($_.ErrorDetails.Message) {
            Write-Host "      Detalle: $($_.ErrorDetails.Message)" -ForegroundColor Red
        }
    }
}

Write-Host "   Total ordenes creadas: $ordenesCreadas/20" -ForegroundColor $(if($ordenesCreadas -eq 20){"Green"}else{"Yellow"})
Write-Host ""

# Verificar ordenes creadas
Write-Host "   Verificando ordenes creadas..." -ForegroundColor Cyan
try {
    $todasOrdenes = Invoke-RestMethod -Uri "$baseUrl/OrdenDeReparacion" -Method Get
    Write-Host "      OK: Total de ordenes en BD: $($todasOrdenes.Count)" -ForegroundColor Green
    
    # Contar por tipo
    $ordenesCelular = ($todasOrdenes | Where-Object { $_.tipoDeOrden -eq 1 }).Count
    $ordenesPc = ($todasOrdenes | Where-Object { $_.tipoDeOrden -eq 2 }).Count
    Write-Host "      - Ordenes Celular: $ordenesCelular" -ForegroundColor White
    Write-Host "      - Ordenes PC: $ordenesPc" -ForegroundColor White
} catch {
    Write-Host "      ERROR: No se pudieron obtener las ordenes" -ForegroundColor Red
}
Write-Host ""

# ========================================
# TESTING LECTURA
# ========================================
Write-Host "4. Testing Lectura de Datos..." -ForegroundColor Yellow
Write-Host ""

# Leer un cliente especifico
if ($clienteIds.Count -gt 0) {
    $primerClienteId = $clienteIds[0]
    Write-Host "   Leyendo cliente ID $primerClienteId..." -ForegroundColor Cyan
    try {
        $cliente = Invoke-RestMethod -Uri "$baseUrl/Clientes/$primerClienteId" -Method Get
        Write-Host "      OK: Cliente obtenido - $($cliente.nombre) $($cliente.apellido)" -ForegroundColor Green
    } catch {
        Write-Host "      ERROR: No se pudo obtener el cliente" -ForegroundColor Red
    }
}
Write-Host ""

# Leer ordenes paginadas
Write-Host "   Leyendo ordenes paginadas (pagina 1, 5 items)..." -ForegroundColor Cyan
try {
    $ordenesPaginadas = Invoke-RestMethod -Uri "$baseUrl/OrdenDeReparacion/paginados?pageNumber=1&pageSize=5" -Method Get
    Write-Host "      OK: Ordenes obtenidas - Total: $($ordenesPaginadas.totalRecords), Pagina: $($ordenesPaginadas.currentPage)" -ForegroundColor Green
} catch {
    Write-Host "      ERROR: No se pudieron obtener ordenes paginadas" -ForegroundColor Red
}
Write-Host ""

# Leer clientes paginados
Write-Host "   Leyendo clientes paginados (pagina 1, 5 items)..." -ForegroundColor Cyan
try {
    $clientesPaginados = Invoke-RestMethod -Uri "$baseUrl/Clientes/paginados?pageNumber=1&pageSize=5" -Method Get
    Write-Host "      OK: Clientes obtenidos - Total: $($clientesPaginados.totalRecords), Pagina: $($clientesPaginados.currentPage)" -ForegroundColor Green
} catch {
    Write-Host "      ERROR: No se pudieron obtener clientes paginados" -ForegroundColor Red
}
Write-Host ""

# ========================================
# RESUMEN FINAL
# ========================================
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  RESUMEN DEL TESTING" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Clientes creados: $clientesCreados/10" -ForegroundColor $(if($clientesCreados -eq 10){"Green"}else{"Yellow"})
Write-Host "Ordenes creadas: $ordenesCreadas/20" -ForegroundColor $(if($ordenesCreadas -eq 20){"Green"}else{"Yellow"})
Write-Host ""

if ($clientesCreados -eq 10 -and $ordenesCreadas -eq 20) {
    Write-Host "TESTING COMPLETADO EXITOSAMENTE" -ForegroundColor Green
} elseif ($ordenesCreadas -gt 0) {
    Write-Host "TESTING COMPLETADO CON ADVERTENCIAS" -ForegroundColor Yellow
} else {
    Write-Host "TESTING COMPLETADO CON ERRORES" -ForegroundColor Red
}
Write-Host ""
Write-Host "Para ver los datos en Swagger: http://localhost:5000/swagger" -ForegroundColor Cyan
Write-Host "Para ver el frontend: http://localhost:4200" -ForegroundColor Cyan
Write-Host ""
