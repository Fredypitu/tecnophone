using AutoMapper;
using Back.Core.DTOs;
using Back.Core.Entities;
namespace Back.Core.Mappers;

public class MapperProfile : Profile
{
public MapperProfile()
    {
        // Mapeos existentes
        CreateMap<Cliente, ClienteDto>().ReverseMap();
        CreateMap<OrdenDeReparacion, OrdenDeReparacionDto>().ReverseMap();
        CreateMap<OrdenDeReparacionCelular, OrdenDeReparacionCelularDto>().ReverseMap();
        CreateMap<OrdenDeReparacionPc, OrdenDeReparacionPcDto>().ReverseMap();

        // Este mapeo con .Include ya no es necesario para la lógica de actualización
        // y puede ser confuso. Lo reemplazamos por mapeos explícitos si fueran necesarios en otros lugares.
        CreateMap<OrdenDeReparacionDto, OrdenDeReparacion>()
            .IncludeAllDerived(); // Asegura que los DTO derivados se mapeen a entidades derivadas.
        
        CreateMap<CreateOrdenDto, OrdenDeReparacionCelular>(); // Necesario para la creación
        CreateMap<CreateOrdenDto, OrdenDeReparacionPc>(); // Necesario para la creación
    }
}
