
namespace Back.Core.DTOs;

public class OrdenDeReparacionPcDto : OrdenDeReparacionDto
{
    public required string DiagnosticoPc { get; set; }
    public required string NombreMarcaPc { get; set; }
    public required string NombreModeloPc { get; set; }
    public required string VersionPc { get; set; }
}
