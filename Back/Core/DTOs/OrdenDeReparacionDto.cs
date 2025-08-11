using Back.Core.Enums;
using Back.Core.Extensions;

namespace Back.Core.DTOs;

public class OrdenDeReparacionDto
{
    public int OrdenDeReparacionId { get; set; }
    public DateTime FechaIngreso { get; set; } = DateTime.UtcNow;
    public DateTime? FechaEgreso { get; set; }
    public EstadoOrden Estado { get; set; }
    public string EstadoNombre => Estado.GetDisplayName();
    public TipoDeOrden TipoDeOrden { get; set; }
    public string TipoDeOrdenNombre => TipoDeOrden.GetDisplayName();
    public double? Precio { get; set; }
    public string? DetalleReparacion { get; set; }
    public double? Presupuesto { get; set; }
    public double? Senia { get; set; }
    public string? Proveedor { get; set; }
    public double CostoRepuesto { get; set; }
    public int ClienteId { get; set; }

}
