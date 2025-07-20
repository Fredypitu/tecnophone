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
        if (cliente == null)
        {
            throw new KeyNotFoundException($"Cliente con ID {id} no encontrado.");
        }
        return _mapper.Map<ClienteDto>(cliente);
    }

    public async Task AddClienteAsync(ClienteDto clienteDto)
    {
        if (clienteDto == null)
        {
            throw new ArgumentNullException(nameof(clienteDto));
        }

        // Verificar si el DNI ya existe
        var existingCliente = await _unitOfWork.ClienteRepository.GetByDniAsync(clienteDto.Dni);
        if (existingCliente != null)
    {
        throw new CustomException("El DNI del cliente ya existe.", "DNI_DUPLICADO");
    }

        var cliente = _mapper.Map<Cliente>(clienteDto);
        await _unitOfWork.ClienteRepository.AddAsync(cliente);
        await _unitOfWork.CompleteAsync();
    }

    public async Task UpdateClienteAsync(ClienteDto clienteDto)
    {
        if (clienteDto == null)
        {
            throw new ArgumentNullException(nameof(clienteDto));
        }

        var cliente = await _unitOfWork.ClienteRepository.GetByIdAsync(clienteDto.ClienteId);
        if (cliente == null)
        {
            throw new KeyNotFoundException($"Cliente con ID {clienteDto.ClienteId} no encontrado.");
        }

        _mapper.Map(clienteDto, cliente); // Actualiza la entidad existente con los datos del DTO
        _unitOfWork.ClienteRepository.Update(cliente);
        await _unitOfWork.CompleteAsync();
    }

    public async Task DeleteClienteAsync(int id)
    {
        var cliente = await _unitOfWork.ClienteRepository.GetByIdAsync(id);
        if (cliente == null)
        {
            throw new KeyNotFoundException($"Cliente con ID {id} no encontrado.");
        }

        _unitOfWork.ClienteRepository.Delete(cliente);
        await _unitOfWork.CompleteAsync();
    }


    public async Task<PagedResponse<ClienteDto>> GetClientesPaginadosAsync(PaginationRequest request)
    {

        var pagedClientes = await _unitOfWork.ClienteRepository.GetClientesPaginados(request);
        var clientesDto = _mapper.Map<IEnumerable<ClienteDto>>(pagedClientes.Data);
        return new PagedResponse<ClienteDto>(clientesDto.ToList(), pagedClientes.PageNumber, pagedClientes.PageSize, pagedClientes.TotalRecords);
    }

    public Task<ClienteDto> GetByDniAsync(string dni)
    {
        throw new NotImplementedException();
    }
}
