using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Back.Core.Entities;

namespace Back.Core.Entities;

public class Cliente
{
    public int ClienteId { get; set; }
    public required string Nombre { get; set; }
    public required string Apellido { get; set; }
    public required string Telefono { get; set; }
    public required string Email { get; set; }
    public required string Dni { get; set; }
    public required string Direccion { get; set; }
     public ICollection<OrdenDeReparacion> OrdenesDeReparacion { get; set; } = new List<OrdenDeReparacion>();
}
