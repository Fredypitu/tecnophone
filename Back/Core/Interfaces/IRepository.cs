using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Back.Core.Interfaces;

public interface IRepository<T> where T : class
{
    Task<T> GetByIdAsync(int id); // Método asíncrono
    Task<IEnumerable<T>> GetAllAsync(); // Método asíncrono
    Task AddAsync(T entity); // Método asíncrono
    void Update(T entity); // Método síncrono
    void Delete(T entity); // Método síncrono
}
