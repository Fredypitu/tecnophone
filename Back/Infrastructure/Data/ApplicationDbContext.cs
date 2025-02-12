using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Back.Core.Entities;
using Back.Infrastructure.Data.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Back.Infrastructure.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    public DbSet<Cliente> Clientes { get; set; }
    //public DbSet<OrdenDeReparacion> OrdenesDeReparacion { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfiguration(new ClienteConfiguration());
        //modelBuilder.ApplyConfiguration(new OrdenReparacionCelularConfiguration());
        //modelBuilder.ApplyConfiguration(new OrdenReparacionPCConfiguration());
    }
}
