using Back.Core.Interfaces.SpecificEntityRepositoryInterfaces;
using Back.Core.Entities;
using Back.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Back.Core.Extensions;

namespace Back.Infrastructure.Repositories;

public class OrdenDeReparacionRepository : BaseRepository<OrdenDeReparacion>, IOrdenDeReparacionRepository
{
    public OrdenDeReparacionRepository(ApplicationDbContext context) : base(context) { }
    
    public async Task<OrdenDeReparacion?> GetOrdenByIdConDetallesAsync(int id)
    {
        return await _context.OrdenesDeReparacion.FirstOrDefaultAsync(o => o.OrdenDeReparacionId == id);
    }
    public async Task<PagedResponse<OrdenDeReparacion>> GetOrdenesDeReparacionPaginados(PaginationRequest request)
    {
        // Los Include no son necesarios aquí tampoco.
        var query = _context.OrdenesDeReparacion.AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.SearchTerm))
        {
            var searchTermLower = request.SearchTerm.ToLower();
            query = query.Where(c => 
                c.OrdenDeReparacionId.ToString().Contains(searchTermLower) ||
                c.Estado.ToString().ToLower().Contains(searchTermLower) ||
                c.Estado.GetDisplayName().ToLower().Contains(searchTermLower)
            );
        }

        var totalRecords = await query.CountAsync();
        var ordenesDeReparacion = await query
            .OrderByDescending(x => x.FechaIngreso)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync();

        return new PagedResponse<OrdenDeReparacion>(ordenesDeReparacion, request.PageNumber, request.PageSize, totalRecords);
    }
}
