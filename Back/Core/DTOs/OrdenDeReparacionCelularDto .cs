namespace Back.Core.DTOs;

public class OrdenDeReparacionCelularDto : OrdenDeReparacionDto
{
    public string? NombreMarcaCelular { get; set; }
    public string? NombreModeloCelular { get; set; }
    public string? VersionCelular { get; set; }
    public string? Empresa { get; set; }
    public string? Pin { get; set; }
    public string? Patron { get; set; }
    public bool Enciende { get; set; }
    public bool Chip { get; set; }
    public bool TarjetaSD { get; set; }
    public required string DiagnosticoCelular { get; set; }
}
