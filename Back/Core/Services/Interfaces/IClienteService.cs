using Back.Core.DTOs;
using Back.Core.Entities;

namespace Back.Core.Services.Interfaces;

public interface IClienteService
{
    Task<IEnumerable<ClienteDto>> GetAllClientesAsync();
    Task<ClienteDto> GetClienteByIdAsync(int id);
    Task<ClienteDto> AddClienteAsync(ClienteDto clienteDto);
    Task UpdateClienteAsync(ClienteDto clienteDto);
    Task DeleteClienteAsync(int id);
    Task<PagedResponse<ClienteDto>> GetClientesPaginadosAsync(PaginationRequest request);
    Task<ClienteDto> GetByDniAsync(string dni);
}
