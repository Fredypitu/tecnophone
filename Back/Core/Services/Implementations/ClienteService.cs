using AutoMapper;
using Back.Core.DTOs;
using Back.Core.Entities;
using Back.Core.Exceptions;
using Back.Core.Interfaces;
using Back.Core.Services.Interfaces;

namespace Back.Core.Services.Implementations;

public class ClienteService : IClienteService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;
    public ClienteService(IUnitOfWork unitOfWork, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
    }

    public async Task<IEnumerable<ClienteDto>> GetAllClientesAsync()
    {
        var clientes = await _unitOfWork.ClienteRepository.GetAllAsync();
        return _mapper.Map<IEnumerable<ClienteDto>>(clientes);
    }

    public async Task<ClienteDto> GetClienteByIdAsync(int id)
    {
        var cliente = await _unitOfWork.ClienteRepository.GetByIdAsync(id);
        return _mapper.Map<ClienteDto>(cliente);
    }

    public async Task<ClienteDto> AddClienteAsync(ClienteDto clienteDto)
    {
        if (clienteDto == null)
        {
            throw new ArgumentNullException(nameof(clienteDto));
        }

        var existingCliente = await _unitOfWork.ClienteRepository.GetByDniAsync(clienteDto.Dni);
        if (existingCliente != null)
        {
            throw new CustomException("El DNI del cliente ya existe.", "DNI_DUPLICADO");
        }

        var cliente = _mapper.Map<Cliente>(clienteDto);
        await _unitOfWork.ClienteRepository.AddAsync(cliente);
        await _unitOfWork.CompleteAsync();
        return _mapper.Map<ClienteDto>(cliente);
    }

    public async Task UpdateClienteAsync(ClienteDto clienteDto)
    {
        if (clienteDto == null)
        {
            throw new ArgumentNullException(nameof(clienteDto));
        }
        
        // GetByIdAsync ya lanza KeyNotFoundException si no lo encuentra.
        var cliente = await _unitOfWork.ClienteRepository.GetByIdAsync(clienteDto.ClienteId);

        _mapper.Map(clienteDto, cliente); // Actualiza la entidad existente con los datos del DTO
        _unitOfWork.ClienteRepository.Update(cliente);
        await _unitOfWork.CompleteAsync();
    }

    public async Task DeleteClienteAsync(int id)
    {
        // GetByIdAsync ya lanza KeyNotFoundException si no lo encuentra.
        var cliente = await _unitOfWork.ClienteRepository.GetByIdAsync(id);
        _unitOfWork.ClienteRepository.Delete(cliente);
        await _unitOfWork.CompleteAsync();
    }


    public async Task<PagedResponse<ClienteDto>> GetClientesPaginadosAsync(PaginationRequest request)
    {

        var pagedClientes = await _unitOfWork.ClienteRepository.GetClientesPaginados(request);
        var clientesDto = _mapper.Map<IEnumerable<ClienteDto>>(pagedClientes.Data);
        return new PagedResponse<ClienteDto>(clientesDto.ToList(), pagedClientes.PageNumber, pagedClientes.PageSize, pagedClientes.TotalRecords);
    }

    public async Task<ClienteDto> GetByDniAsync(string dni)
    {
        var cliente = await _unitOfWork.ClienteRepository.GetByDniAsync(dni);
        if (cliente == null)
        {
            throw new KeyNotFoundException($"Cliente con DNI {dni} no encontrado.");
        }
        return _mapper.Map<ClienteDto>(cliente);
    }
}
