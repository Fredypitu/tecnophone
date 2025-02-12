using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using Back.Core.DTOs;
using Back.Core.Entities;
namespace Back.Core.Mappers;

public class MapperProfile : Profile
{
    public MapperProfile()
    {
        CreateMap<Cliente, ClienteDto>().ReverseMap();
        // Agrega más mapeos aquí según sea necesario
    }
}

