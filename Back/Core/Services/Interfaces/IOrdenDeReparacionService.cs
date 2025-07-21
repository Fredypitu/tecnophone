using Back.Core.DTOs;
using Back.Core.Entities;

namespace Back.Core.Services.Interfaces;

public interface IOrdenDeReparacionService
{
        Task<IEnumerable<OrdenDeReparacionDto>> GetAllOrdenesAsync();
        Task<OrdenDeReparacionDto> GetOrdenByIdAsync(int id);
        Task<OrdenDeReparacionDto> AddOrdenAsync(CreateOrdenDto createOrdenDto);
        Task UpdateCelularAsync(int id, OrdenDeReparacionCelularDto celularDto);
        Task UpdatePcAsync(int id, OrdenDeReparacionPcDto pcDto);
        Task DeleteOrdenAsync(int id);
        Task<PagedResponse<OrdenDeReparacionDto>> GetOrdenesDeReparacionPaginadosAsync(PaginationRequest request);

}
