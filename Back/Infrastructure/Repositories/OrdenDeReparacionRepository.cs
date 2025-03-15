using Back.Core.Interfaces.SpecificEntityRepositoryInterfaces;
using Back.Core.Entities;
using Back.Infrastructure.Data;

namespace Back.Infrastructure.Repositories;

public class OrdenDeReparacionRepository : BaseRepository<OrdenDeReparacion>, IOrdenDeReparacionRepository
{
    public OrdenDeReparacionRepository(ApplicationDbContext context) : base(context) { }

}
