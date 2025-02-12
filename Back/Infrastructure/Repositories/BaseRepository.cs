using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Back.Core.Interfaces;
using Back.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Back.Infrastructure.Repositories;

public abstract class BaseRepository<T> : IRepository<T> where T : class
{
    protected readonly ApplicationDbContext _context;

    public BaseRepository(ApplicationDbContext context)
    {
        _context = context;
    }

public async Task<T> GetByIdAsync(int id)
{
    var entity = await _context.Set<T>().FindAsync(id);
    if (entity == null)
    {
        throw new KeyNotFoundException($"No se encontró la entidad de tipo {typeof(T).Name} con id {id}.");
    }
    return entity;
}

    public async Task<IEnumerable<T>> GetAllAsync()
    {
        return await _context.Set<T>().ToListAsync();
    }

    public async Task AddAsync(T entity)
    {
        await _context.Set<T>().AddAsync(entity);
    }

    public void Update(T entity)
    {
        _context.Set<T>().Update(entity);
    }

    public void Delete(T entity)
    {
        _context.Set<T>().Remove(entity);
    }
}


