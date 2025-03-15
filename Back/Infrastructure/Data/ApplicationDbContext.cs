
using Back.Core.Entities;
using Back.Core.Enums;
using Back.Infrastructure.Data.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Back.Infrastructure.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    public DbSet<Cliente> Clientes { get; set; }
    public DbSet<OrdenDeReparacion> OrdenesDeReparacion { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfiguration(new ClienteConfiguration());
        modelBuilder.Entity<OrdenDeReparacion>()
            .HasDiscriminator<TipoDeOrden>("TipoDeOrden") // Columna discriminadora
            .HasValue<OrdenDeReparacion>(TipoDeOrden.Base) // Valor para la clase base
            .HasValue<OrdenDeReparacionCelular>(TipoDeOrden.Celular) // Valor para Celular
            .HasValue<OrdenDeReparacionPc>(TipoDeOrden.Pc); // Valor para Pc
    }
}
