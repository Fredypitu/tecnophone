using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Back.Core.Entities;

namespace Back.Core.Interfaces.SpecificEntityRepositoryInterfaces;

public interface IClienteRepository : IRepository<Cliente>
{
    Task<Cliente> GetByDniAsync(string dni);
}