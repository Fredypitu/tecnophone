using AutoMapper;
using Back.Core.DTOs;
using Back.Core.Entities;
namespace Back.Core.Mappers;

public class MapperProfile : Profile
{
    public MapperProfile()
    {
        CreateMap<Cliente, ClienteDto>().ReverseMap();
        CreateMap<OrdenDeReparacion, OrdenDeReparacionDto>().ReverseMap();
        CreateMap<OrdenDeReparacionCelular, OrdenDeReparacionCelularDto>().ReverseMap();
        CreateMap<OrdenDeReparacionPc, OrdenDeReparacionPcDto>().ReverseMap();
    }
}

