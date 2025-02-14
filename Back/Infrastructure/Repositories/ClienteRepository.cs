using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using back.Core.Entities;
using Back.Core.Entities;
using Back.Core.Interfaces.SpecificEntityRepositoryInterfaces;
using Back.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Back.Infrastructure.Repositories;

public class ClienteRepository : BaseRepository<Cliente>, IClienteRepository
{
    public ClienteRepository(ApplicationDbContext context) : base(context) { }

    public async Task<Cliente> GetByDniAsync(string dni)
    {
        var cliente = await _context.Clientes.FirstOrDefaultAsync(c => c.Dni == dni);
        if (cliente == null)
        {
            throw new KeyNotFoundException($"No se encontró un cliente con DNI: {dni}");
        }
        return cliente;
    }

    public async Task<PagedResponse<Cliente>> GetClientesPaginados(PaginationRequest request)
    {
        var query = _context.Clientes.AsQueryable();

        var totalRecords = await query.CountAsync();
        var clientes = await query
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync();

        return new PagedResponse<Cliente>(clientes, request.PageNumber, request.PageSize, totalRecords);
    }
}
