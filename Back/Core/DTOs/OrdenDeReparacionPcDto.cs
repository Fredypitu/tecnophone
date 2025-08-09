
namespace Back.Core.DTOs;

public class OrdenDeReparacionPcDto : OrdenDeReparacionDto
{
    public required string DiagnosticoPc { get; set; }
    public string? NombreMarcaPc { get; set; }
    public string? NombreModeloPc { get; set; }
    public string? VersionPc { get; set; }
}
