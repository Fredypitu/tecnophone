using Back.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Back.Infrastructure.Data.Configurations;

public class ClienteConfiguration : IEntityTypeConfiguration<Cliente>
{
    public void Configure(EntityTypeBuilder<Cliente> builder)
    {
        builder.HasKey(c => c.ClienteId);
        builder.Property(c => c.Nombre).IsRequired().HasMaxLength(50);
        builder.Property(c => c.Apellido).IsRequired().HasMaxLength(50);
        builder.Property(c => c.Telefono).IsRequired().HasMaxLength(20);
        builder.Property(c => c.Email).IsRequired().HasMaxLength(100);
        builder.Property(c => c.Dni).IsRequired().HasMaxLength(20);
        builder.Property(c => c.Direccion).IsRequired().HasMaxLength(100);
        builder.HasMany(c => c.OrdenesDeReparacion)
               .WithOne(o => o.Cliente)
               .HasForeignKey(o => o.ClienteId);
    }
}
