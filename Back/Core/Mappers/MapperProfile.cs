using AutoMapper;
using Back.Core.DTOs;
using Back.Core.Entities;
using Back.Core.Extensions;

namespace Back.Core.Mappers;

public class MapperProfile : Profile
{
    public MapperProfile()
    {
        CreateMap<Cliente, ClienteDto>().ReverseMap();

        // Mapeo de Entidad a DTO con herencia
        CreateMap<OrdenDeReparacion, OrdenDeReparacionDto>()
            .ForMember(dest => dest.EstadoNombre, opt => opt.MapFrom(src => src.Estado.GetDisplayName()))
            .ForMember(dest => dest.TipoDeOrdenNombre, opt => opt.MapFrom(src => src.TipoDeOrden.GetDisplayName()))
            .ForMember(dest => dest.FechaIngreso, opt => opt.MapFrom(src => src.FechaIngreso))
            .Include<OrdenDeReparacionCelular, OrdenDeReparacionCelularDto>()
            .Include<OrdenDeReparacionPc, OrdenDeReparacionPcDto>();

        CreateMap<OrdenDeReparacionCelular, OrdenDeReparacionCelularDto>().ReverseMap();
        CreateMap<OrdenDeReparacionPc, OrdenDeReparacionPcDto>().ReverseMap();

        // Mapeo de DTO a Entidad con herencia
        CreateMap<OrdenDeReparacionDto, OrdenDeReparacion>()
            .IncludeAllDerived();

        CreateMap<CreateOrdenDto, OrdenDeReparacion>()
            .Include<CreateOrdenDto, OrdenDeReparacionCelular>()
            .Include<CreateOrdenDto, OrdenDeReparacionPc>();
            
        CreateMap<CreateOrdenDto, OrdenDeReparacionCelular>(); // Necesario para la creación
        CreateMap<CreateOrdenDto, OrdenDeReparacionPc>(); // Necesario para la creación
    }
}
