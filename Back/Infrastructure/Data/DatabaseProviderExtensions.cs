using Microsoft.EntityFrameworkCore;

namespace Back.Infrastructure.Data;

public static class DatabaseProviderExtensions
{
    public static IServiceCollection AddDatabaseProvider(this IServiceCollection services, IConfiguration configuration)
    {
        var databaseProvider =
            Environment.GetEnvironmentVariable("DatabaseProvider")
            ?? configuration.GetValue<string>("DatabaseProvider")
            ?? "SqlServer";

        var connectionString =
            Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection")
            ?? configuration["ConnectionStrings:DefaultConnection"];

        Console.WriteLine("DatabaseProvider: " + databaseProvider);
        Console.WriteLine("ConnectionString: " + connectionString);

        switch (databaseProvider.ToLower())
        {
            case "postgresql":
                services.AddDbContext<ApplicationDbContext>(options =>
                    options.UseNpgsql(connectionString));
                break;

            case "sqlserver":
            default:
                services.AddDbContext<ApplicationDbContext>(options =>
                    options.UseSqlServer(connectionString));
                break;
        }

        return services;
    }
}