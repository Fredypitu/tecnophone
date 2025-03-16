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

        // Mapeos adicionales para manejar la herencia
        CreateMap<OrdenDeReparacionDto, OrdenDeReparacion>()
        .Include<OrdenDeReparacionCelularDto, OrdenDeReparacionCelular>()
        .Include<OrdenDeReparacionPcDto, OrdenDeReparacionPc>();

        CreateMap<OrdenDeReparacionCelularDto, OrdenDeReparacionCelular>();
        CreateMap<OrdenDeReparacionPcDto, OrdenDeReparacionPc>();
    }
}

