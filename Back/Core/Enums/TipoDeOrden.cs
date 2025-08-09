using System.ComponentModel.DataAnnotations;

namespace Back.Core.Enums;

public enum TipoDeOrden
{
    [Display(Name = "Base")]
    Base,

    [Display(Name = "Celular")]
    Celular,

    [Display(Name = "PC")]
    Pc
}
