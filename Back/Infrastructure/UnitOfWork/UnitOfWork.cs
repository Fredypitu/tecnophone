using Back.Core.Interfaces;
using Back.Core.Interfaces.SpecificEntityRepositoryInterfaces;
using Back.Infrastructure.Data;
using Back.Infrastructure.Repositories;

namespace Back.Infrastructure.UnitOfWork;

public class UnitOfWork : IUnitOfWork
{
    private readonly ApplicationDbContext _context;

    public UnitOfWork(ApplicationDbContext context)
    {
        _context = context;
    }

    public IClienteRepository ClienteRepository => new ClienteRepository(_context);
    public IOrdenDeReparacionRepository OrdenDeReparacionRepository => new OrdenDeReparacionRepository(_context);

    public async Task CompleteAsync()
    {
        await _context.SaveChangesAsync(); // Guardar cambios de manera asíncrona
    }
        public void Dispose()
    {
        _context.Dispose();
    }
}


