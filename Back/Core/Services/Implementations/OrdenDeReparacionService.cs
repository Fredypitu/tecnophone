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
        var orden = await _unitOfWork.OrdenDeReparacionRepository.GetByIdAsync(id);
        return _mapper.Map<OrdenDeReparacionDto>(orden);
    }

    public async Task AddOrdenAsync(OrdenDeReparacionDto ordenDto)
{
    if (ordenDto == null)
    {
        throw new ArgumentNullException(nameof(ordenDto), "El DTO de la orden no puede ser nulo.");
    }

    var orden = _mapper.Map<OrdenDeReparacion>(ordenDto);
    await _unitOfWork.OrdenDeReparacionRepository.AddAsync(orden);
    await _unitOfWork.CompleteAsync();
}

    public async Task UpdateOrdenAsync(OrdenDeReparacionDto ordenDto)
    {
        if (ordenDto == null)
        {
            throw new ArgumentNullException(nameof(ordenDto));
        }

        // 1. Obtener la entidad existente de la base de datos.
        // GetByIdAsync lanzará una excepción si no se encuentra, lo cual es el comportamiento deseado.
        var orden = await _unitOfWork.OrdenDeReparacionRepository.GetByIdAsync(ordenDto.OrdenDeReparacionId);

        // 2. Mapear los cambios del DTO a la entidad que ya está siendo rastreada por EF Core.
        _mapper.Map(ordenDto, orden);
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

    public async Task AddOrdenCelularAsync(OrdenDeReparacionCelularDto celularDto)
    {
        var orden = _mapper.Map<OrdenDeReparacionCelular>(celularDto);
        await _unitOfWork.OrdenDeReparacionRepository.AddAsync(orden);
        await _unitOfWork.CompleteAsync();
    }

    public async Task<PagedResponse<OrdenDeReparacionDto>> GetOrdenesDeReparacionPaginadosAsync(PaginationRequest request)
    {
        var pagedOrdenes = await _unitOfWork.OrdenDeReparacionRepository.GetOrdenesDeReparacionPaginados(request);
        var ordenesDto = _mapper.Map<IEnumerable<OrdenDeReparacionDto>>(pagedOrdenes.Data);
        return new PagedResponse<OrdenDeReparacionDto>(ordenesDto.ToList(), pagedOrdenes.PageNumber, pagedOrdenes.PageSize, pagedOrdenes.TotalRecords);
    }

    public async Task AddOrdenPcAsync(OrdenDeReparacionPcDto pcDto)
    {
        var orden = _mapper.Map<OrdenDeReparacionPc>(pcDto);
        await _unitOfWork.OrdenDeReparacionRepository.AddAsync(orden);
        await _unitOfWork.CompleteAsync();
    }
}
