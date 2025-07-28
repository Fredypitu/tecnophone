using Back.Core.Interfaces.SpecificEntityRepositoryInterfaces;
using Back.Core.Entities;
using Back.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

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

        var totalRecords = await query.CountAsync();
        var ordenesDeReparacion = await query
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync();

        return new PagedResponse<OrdenDeReparacion>(ordenesDeReparacion, request.PageNumber, request.PageSize, totalRecords);
    }
}
