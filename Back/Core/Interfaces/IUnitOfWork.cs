using Back.Core.Interfaces.SpecificEntityRepositoryInterfaces;

namespace Back.Core.Interfaces;

public interface IUnitOfWork : IDisposable
{
    IClienteRepository ClienteRepository { get; }
    IOrdenDeReparacionRepository OrdenDeReparacionRepository{ get; }
    Task CompleteAsync();
}