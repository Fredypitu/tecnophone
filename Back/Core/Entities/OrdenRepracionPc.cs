namespace Back.Core.Entities;

public class OrdenDeReparacionPc : OrdenDeReparacion
{
    public string? DiagnosticoPc { get; set; }
    public string? NombreMarcaPc { get; set; }
    public string? NombreModeloPc { get; set; }
    public string? VersionPc { get; set; }
}
