using Back.Core.Enums;

namespace Back.Core.Entities;

public class OrdenDeReparacion
{
    public int OrdenDeReparacionId { get; set; }
    public DateTime FechaIngreso { get; set; } = DateTime.UtcNow;
    public DateTime? FechaEgreso { get; set; }
    public double Precio { get; set; }
    public EstadoOrden Estado { get; set; } = EstadoOrden.EnReparacion;
    public required string DetalleReparacion { get; set; }
    public double? Presupuesto { get; set; }
    public double? Seña { get; set; }
    public string? Proveedor { get; set; }
    public double? CostoRepuesto { get; set; }
    public int ClienteId { get; set; }
    public TipoDeOrden TipoDeOrden { get; set; } // Propiedad discriminadora
}
