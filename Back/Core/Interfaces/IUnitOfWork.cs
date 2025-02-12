using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Back.Core.Interfaces.SpecificEntityRepositoryInterfaces;

namespace Back.Core.Interfaces;

public interface IUnitOfWork : IDisposable
{
    IClienteRepository ClienteRepository { get; }
    Task CompleteAsync();
}