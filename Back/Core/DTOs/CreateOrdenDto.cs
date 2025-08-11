using Back.Core.Enums;

namespace Back.Core.DTOs;

/// <summary>
/// DTO unificado para la creación de cualquier tipo de orden de reparación.
/// Contiene todas las propiedades comunes y específicas para asegurar que no se pierdan datos
/// durante la deserialización en el controlador.
/// </summary>
public class CreateOrdenDto
{
    // Propiedades Comunes
    public int ClienteId { get; set; }
    public TipoDeOrden TipoDeOrden { get; set; }
    public string? DetalleReparacion { get; set; } // O una descripción inicial del problema
    public string? Observaciones { get; set; }

    public double? Precio { get; set; }
    public double? Presupuesto { get; set; }
    public double? Senia { get; set; }

    // Propiedades Específicas de Celular (de OrdenDeReparacionCelularDto)
    public string? Empresa { get; set; }
    public bool? Chip { get; set; }
    public bool? TarjetaSD { get; set; }
    public string? DiagnosticoCelular { get; set; }
    public string? Pin { get; set; }
    public string? Patron { get; set; }
    public string? NombreMarcaCelular { get; set; }
    public string? NombreModeloCelular { get; set; }
    public string? VersionCelular { get; set; }
    public bool? Enciende { get; set; }

    // Propiedades Específicas de PC (de OrdenDeReparacionPcDto)
    public string? DiagnosticoPc { get; set; }
    public string? NombreMarcaPc { get; set; }
    public string? NombreModeloPc { get; set; }
    public string? VersionPc { get; set; }
}