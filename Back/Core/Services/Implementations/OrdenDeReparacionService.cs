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
        var orden = _mapper.Map<OrdenDeReparacion>(ordenDto);
        _unitOfWork.OrdenDeReparacionRepository.Update(orden);
        await _unitOfWork.CompleteAsync();
    }

    public async Task DeleteOrdenAsync(int id)
    {
        var orden = await _unitOfWork.OrdenDeReparacionRepository.GetByIdAsync(id);
        if (orden != null)
        {
            _unitOfWork.OrdenDeReparacionRepository.Delete(orden);
            await _unitOfWork.CompleteAsync();
        }
    }

    public async Task AddOrdenCelularAsync(OrdenDeReparacionCelularDto celularDto)
    {
        var orden = _mapper.Map<OrdenDeReparacionCelular>(celularDto);
        await _unitOfWork.OrdenDeReparacionRepository.AddAsync(orden);
        await _unitOfWork.CompleteAsync();
    }

    public async Task AddOrdenPcAsync(OrdenDeReparacionPcDto pcDto)
    {
        var orden = _mapper.Map<OrdenDeReparacionPc>(pcDto);
        await _unitOfWork.OrdenDeReparacionRepository.AddAsync(orden);
        await _unitOfWork.CompleteAsync();
    }
}
