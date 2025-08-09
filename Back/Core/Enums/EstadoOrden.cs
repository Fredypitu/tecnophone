using System.ComponentModel.DataAnnotations;

namespace Back.Core.Enums
{
    public enum EstadoOrden
    {
        [Display(Name = "En reparación")]
        EnReparacion,

        [Display(Name = "En espera de repuesto")]
        EnEsperaDeRepuesto,

        [Display(Name = "Arreglado")]
        Arreglado,

        [Display(Name = "Sin solución")]
        SinSolucion,

        [Display(Name = "Entregado")]
        Entregado
    }
}
