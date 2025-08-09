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
    return await _context.Clientes.FirstOrDefaultAsync(c => c.Dni == dni);
}

    public async Task<PagedResponse<Cliente>> GetClientesPaginados(PaginationRequest request)
    {
        var query = _context.Clientes.AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.SearchTerm))
        {
            var searchTermLower = request.SearchTerm.ToLower();
            query = query.Where(c => 
                c.Nombre.ToLower().Contains(searchTermLower) ||
                c.Apellido.ToLower().Contains(searchTermLower) ||
                c.Dni.Contains(searchTermLower)
            );
        }
        var totalRecords = await query.CountAsync();

        var clientes = await query
            .OrderBy(c => c.ClienteId)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync();

        return new PagedResponse<Cliente>(clientes, request.PageNumber, request.PageSize, totalRecords);
    }
}
