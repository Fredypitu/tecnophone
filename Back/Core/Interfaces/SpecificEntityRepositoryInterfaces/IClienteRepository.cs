using Back.Core.Entities;

namespace Back.Core.Interfaces.SpecificEntityRepositoryInterfaces;

public interface IClienteRepository : IRepository<Cliente>
{
    Task<Cliente> GetByDniAsync(string dni);

    Task<PagedResponse<Cliente>> GetClientesPaginados(PaginationRequest request);
}