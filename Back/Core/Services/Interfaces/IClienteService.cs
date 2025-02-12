using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Back.Core.DTOs;

namespace Back.Core.Services.Interfaces;

public interface IClienteService
{
    Task<IEnumerable<ClienteDto>> GetAllClientesAsync();
    Task<ClienteDto> GetByDniAsync(string dni);
    Task<ClienteDto> GetClienteByIdAsync(int id);
    Task AddClienteAsync(ClienteDto clienteDto);
    Task UpdateClienteAsync(ClienteDto clienteDto);
    Task DeleteClienteAsync(int id);
}
