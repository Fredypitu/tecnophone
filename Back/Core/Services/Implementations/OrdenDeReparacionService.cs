using AutoMapper;
using Back.Core.DTOs;
using Back.Core.Entities;
using Back.Core.Interfaces;
using Back.Core.Services.Interfaces;

namespace Back.Core.Services.Implementations;

public class OrdenDeReparacionService : IOrdenDeReparacionService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;

    public OrdenDeReparacionService(IUnitOfWork unitOfWork, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
    }

    public async Task<IEnumerable<OrdenDeReparacionDto>> GetAllOrdenesAsync()
    {
        var ordenes = await _unitOfWork.OrdenDeReparacionRepository.GetAllAsync();
        return _mapper.Map<IEnumerable<OrdenDeReparacionDto>>(ordenes);
    }

    public async Task<OrdenDeReparacionDto> GetOrdenByIdAsync(int id)
    {
        var orden = await _unitOfWork.OrdenDeReparacionRepository.GetOrdenByIdConDetallesAsync(id);
        if (orden == null) throw new KeyNotFoundException($"No se encontró la orden con ID {id}");

        return _mapper.Map<OrdenDeReparacionDto>(orden);
    }

    public async Task<OrdenDeReparacionDto> AddOrdenAsync(CreateOrdenDto createOrdenDto)
    {
        if (createOrdenDto == null)
        {
            throw new ArgumentNullException(nameof(createOrdenDto), "El DTO de la orden no puede ser nulo.");
        }

        OrdenDeReparacion orden;
        if (createOrdenDto.TipoDeOrden == Core.Enums.TipoDeOrden.Celular)
        {
            orden = _mapper.Map<OrdenDeReparacionCelular>(createOrdenDto);
        }
        else if (createOrdenDto.TipoDeOrden == Core.Enums.TipoDeOrden.Pc)
        {
            orden = _mapper.Map<OrdenDeReparacionPc>(createOrdenDto);
        }
        else
        {
            throw new ArgumentException("Tipo de orden no válido.", nameof(createOrdenDto.TipoDeOrden));
        }

        await _unitOfWork.OrdenDeReparacionRepository.AddAsync(orden);
        await _unitOfWork.CompleteAsync();
        return _mapper.Map<OrdenDeReparacionDto>(orden);
    }

    public async Task UpdateCelularAsync(int id, OrdenDeReparacionCelularDto celularDto)
    {
        if (id != celularDto.OrdenDeReparacionId)
        {
            throw new ArgumentException("El ID de la ruta no coincide con el ID del DTO.");
        }

        var orden = await _unitOfWork.OrdenDeReparacionRepository.GetByIdAsync(id);
        if (orden is not OrdenDeReparacionCelular)
        {
            throw new InvalidOperationException($"La orden {id} no es un celular y no puede ser actualizada con datos de celular.");
        }

        _mapper.Map(celularDto, orden);
        _unitOfWork.OrdenDeReparacionRepository.Update(orden);
        await _unitOfWork.CompleteAsync();
    }

    public async Task UpdatePcAsync(int id, OrdenDeReparacionPcDto pcDto)
    {
        if (id != pcDto.OrdenDeReparacionId)
        {
            throw new ArgumentException("El ID de la ruta no coincide con el ID del DTO.");
        }

        var orden = await _unitOfWork.OrdenDeReparacionRepository.GetByIdAsync(id);
        if (orden is not OrdenDeReparacionPc)
        {
            throw new InvalidOperationException($"La orden {id} no es una PC y no puede ser actualizada con datos de PC.");
        }

        _mapper.Map(pcDto, orden);
        _unitOfWork.OrdenDeReparacionRepository.Update(orden);
        await _unitOfWork.CompleteAsync();
    }

    public async Task DeleteOrdenAsync(int id)
    {
        // GetByIdAsync lanzará una KeyNotFoundException si la orden no existe.
        var orden = await _unitOfWork.OrdenDeReparacionRepository.GetByIdAsync(id);
        _unitOfWork.OrdenDeReparacionRepository.Delete(orden);
        await _unitOfWork.CompleteAsync();
    }

    public async Task<PagedResponse<OrdenDeReparacionDto>> GetOrdenesDeReparacionPaginadosAsync(PaginationRequest request)
    {
        var pagedOrdenes = await _unitOfWork.OrdenDeReparacionRepository.GetOrdenesDeReparacionPaginados(request);
        var ordenesDto = _mapper.Map<IEnumerable<OrdenDeReparacionDto>>(pagedOrdenes.Data);
        return new PagedResponse<OrdenDeReparacionDto>(ordenesDto.ToList(), pagedOrdenes.PageNumber, pagedOrdenes.PageSize, pagedOrdenes.TotalRecords);
    }
}
