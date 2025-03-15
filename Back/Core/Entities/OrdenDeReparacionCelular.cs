using Back.Core.Enums;

namespace Back.Core.Entities;

public class OrdenDeReparacionCelular : OrdenDeReparacion
{
    public required string Empresa { get; set; }
    public bool Chip { get; set; }
    public bool TarjetaSD { get; set; }
    public required string DiagnosticoCelular { get; set; }
    public int Pin { get; set; }
    public required string Patron { get; set; }
    public required string NombreMarcaCelular { get; set; }
    public required string NombreModeloCelular { get; set; }
    public required string VersionCelular { get; set; }
    public bool Enciende { get; set; }
}
