using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Threading.Tasks;


namespace Back.Core.DTOs;

public class ClienteDto
{
    public int ClienteId { get; set; }
    
    [Required]
    [Column(TypeName = "varchar(30)")]
    public required string Nombre { get; set; }
    [Required]
    [Column(TypeName = "varchar(30)")]
    public required string Apellido { get; set; }
    public required string Telefono { get; set; }

    public required string Email { get; set; }
    [Required]
    [Column(TypeName = "varchar(8)")]
    public required string Dni { get; set; }

    public required string Direccion { get; set; }
}