using Back.Core.Entities;

namespace Back.Core.Interfaces.SpecificEntityRepositoryInterfaces;

public interface IOrdenDeReparacionRepository : IRepository<OrdenDeReparacion>
{
    Task<PagedResponse<OrdenDeReparacion>> GetOrdenesDeReparacionPaginados(PaginationRequest request);
}
