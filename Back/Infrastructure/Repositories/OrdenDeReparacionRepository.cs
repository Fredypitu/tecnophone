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
        var query = _context.OrdenesDeReparacion.AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.SearchTerm))
        {
            query = query.Where(c =>
                EF.Functions.Like(
                    c.OrdenDeReparacionId.ToString(),
                    $"%{request.SearchTerm}%"
                )
            );
        }

        var totalRecords = await query.CountAsync();

        var ordenesDeReparacion = await query
            .OrderByDescending(x => x.FechaIngreso)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync();

        return new PagedResponse<OrdenDeReparacion>(
            ordenesDeReparacion,
            request.PageNumber,
            request.PageSize,
            totalRecords
        );
    }

}
