namespace Back.Core.DTOs;

public class OrdenDeReparacionCelularDto : OrdenDeReparacionDto
{
    public required string Empresa { get; set; }
    public bool Chip { get; set; }
    public bool TarjetaSD { get; set; }
    public required string DiagnosticoCelular { get; set; }
    public string? Pin { get; set; }
    public string? Patron { get; set; }
    public required string NombreMarcaCelular { get; set; }
    public required string NombreModeloCelular { get; set; }
    public required string VersionCelular { get; set; }
    public bool Enciende { get; set; }
}
