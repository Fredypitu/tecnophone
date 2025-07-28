using AutoMapper;
using Back.Core.DTOs;
using Back.Core.Entities;
namespace Back.Core.Mappers;

public class MapperProfile : Profile
{
public MapperProfile()
    {
        CreateMap<Cliente, ClienteDto>().ReverseMap();

        // Mapeo de Entidad a DTO con herencia
        CreateMap<OrdenDeReparacion, OrdenDeReparacionDto>()
            .Include<OrdenDeReparacionCelular, OrdenDeReparacionCelularDto>()
            .Include<OrdenDeReparacionPc, OrdenDeReparacionPcDto>();
        CreateMap<OrdenDeReparacionCelular, OrdenDeReparacionCelularDto>().ReverseMap();
        CreateMap<OrdenDeReparacionPc, OrdenDeReparacionPcDto>().ReverseMap();

        // Mapeo de DTO a Entidad con herencia
        CreateMap<OrdenDeReparacionDto, OrdenDeReparacion>()
            .IncludeAllDerived();

        CreateMap<CreateOrdenDto, OrdenDeReparacionCelular>(); // Necesario para la creación
        CreateMap<CreateOrdenDto, OrdenDeReparacionPc>(); // Necesario para la creación
    }
}
