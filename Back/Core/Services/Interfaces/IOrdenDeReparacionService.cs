using Back.Core.DTOs;
using Back.Core.Entities;

namespace Back.Core.Services.Interfaces;

public interface IOrdenDeReparacionService
{
        Task<IEnumerable<OrdenDeReparacionDto>> GetAllOrdenesAsync();
        Task<OrdenDeReparacionDto> GetOrdenByIdAsync(int id);
        Task AddOrdenAsync(OrdenDeReparacionDto ordenDto);
        Task UpdateOrdenAsync(OrdenDeReparacionDto ordenDto);
        Task DeleteOrdenAsync(int id);
        Task AddOrdenCelularAsync(OrdenDeReparacionCelularDto celularDto);
        Task AddOrdenPcAsync (OrdenDeReparacionPcDto pcDto);
        Task<PagedResponse<OrdenDeReparacionDto>> GetOrdenesDeReparacionPaginadosAsync(PaginationRequest request);

}
