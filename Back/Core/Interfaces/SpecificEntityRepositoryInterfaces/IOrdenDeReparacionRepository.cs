using Back.Core.Entities;

namespace Back.Core.Interfaces.SpecificEntityRepositoryInterfaces;

public interface IOrdenDeReparacionRepository : IRepository<OrdenDeReparacion>
{
    Task<OrdenDeReparacion?> GetOrdenByIdConDetallesAsync(int id);

    Task<PagedResponse<OrdenDeReparacion>> GetOrdenesDeReparacionPaginados(PaginationRequest request);
}
