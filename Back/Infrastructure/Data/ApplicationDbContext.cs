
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

    // Configuración del enum Estado como string
    modelBuilder.Entity<OrdenDeReparacion>()
        .Property(o => o.Estado)
        .HasConversion<string>(); // Guarda el enum como texto ("EnReparacion", etc.)
        
    modelBuilder.Entity<OrdenDeReparacion>()
        .Property(o => o.TipoDeOrden)
        .HasConversion<string>();

    // Configuración de fechas para PostgreSQL
    modelBuilder.Entity<OrdenDeReparacion>()
        .Property(o => o.FechaIngreso)
        .HasColumnType("timestamp without time zone");
        
    modelBuilder.Entity<OrdenDeReparacion>()
        .Property(o => o.FechaEgreso)
        .HasColumnType("timestamp without time zone");

    // Configuración del discriminador para la herencia
    modelBuilder.Entity<OrdenDeReparacion>()
        .HasDiscriminator<TipoDeOrden>("TipoDeOrden") // Columna discriminadora
        .HasValue<OrdenDeReparacion>(TipoDeOrden.Base) // Valor para la clase base
        .HasValue<OrdenDeReparacionCelular>(TipoDeOrden.Celular) // Valor para Celular
        .HasValue<OrdenDeReparacionPc>(TipoDeOrden.Pc); // Valor para Pc
}
}
