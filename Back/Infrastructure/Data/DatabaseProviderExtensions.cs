using Microsoft.EntityFrameworkCore;

namespace Back.Infrastructure.Data;

public static class DatabaseProviderExtensions
{
    public static IServiceCollection AddDatabaseProvider(this IServiceCollection services, IConfiguration configuration)
    {
        // Obtener el proveedor de base de datos
        var databaseProvider =
            Environment.GetEnvironmentVariable("DatabaseProvider")
            ?? configuration.GetValue<string>("DatabaseProvider")
            ?? "SqlServer";

        // Obtener connection string con prioridad a variables de entorno
        // CORRECCIÓN 1: Usar GetConnectionString para leer correctamente del appsettings.json
        var connectionString =
            Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection")
            ?? Environment.GetEnvironmentVariable("DATABASE_URL") // Railway usa DATABASE_URL
            ?? configuration.GetConnectionString("DefaultConnection"); 

        // Logs de diagnóstico
        Console.WriteLine("=== DATABASE CONFIGURATION ===");
        Console.WriteLine($"Environment: {Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT")}");
        Console.WriteLine($"DatabaseProvider: {databaseProvider}");
        Console.WriteLine($"ConnectionString Source: {GetConnectionStringSource()}");
        Console.WriteLine($"ConnectionString (masked): {MaskConnectionString(connectionString)}");
        Console.WriteLine("==============================");

        // Validar que tenemos connection string
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException(
                "No connection string found. Please set ConnectionStrings__DefaultConnection or DATABASE_URL environment variable.");
        }

        // Convertir DATABASE_URL de Railway a formato .NET si es necesario
        if (connectionString.StartsWith("postgresql://") || connectionString.StartsWith("postgres://"))
        {
            connectionString = ConvertPostgresUrlToConnectionString(connectionString);
            Console.WriteLine("Converted Railway DATABASE_URL to .NET format");
        }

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

        string GetConnectionStringSource()
        {
            if (!string.IsNullOrEmpty(Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection")))
                return "Environment Variable (ConnectionStrings__DefaultConnection)";
            if (!string.IsNullOrEmpty(Environment.GetEnvironmentVariable("DATABASE_URL")))
                return "Environment Variable (DATABASE_URL)";
            return "appsettings.json";
        }
    }

    private static string ConvertPostgresUrlToConnectionString(string databaseUrl)
    {
        try
        {
            var uri = new Uri(databaseUrl.Replace("postgres://", "postgresql://"));
            
            // CORRECCIÓN 2: Limitar el split a 2 partes para no romper contraseñas con ':'
            // y decodificar la contraseña por si tiene caracteres especiales (%20, etc)
            var userInfo = uri.UserInfo.Split(new[] { ':' }, 2);
            var username = userInfo[0];
            var password = userInfo.Length > 1 ? System.Net.WebUtility.UrlDecode(userInfo[1]) : string.Empty;
            
            var connectionString = $"Host={uri.Host};" +
                                 $"Port={uri.Port};" +
                                 $"Database={uri.LocalPath.TrimStart('/')};" +
                                 $"Username={username};" +
                                 $"Password={password};" +
                                 $"SSL Mode=Require;" +
                                 $"Trust Server Certificate=true";
            
            return connectionString;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error converting DATABASE_URL: {ex.Message}");
            throw new InvalidOperationException("Invalid DATABASE_URL format", ex);
        }
    }

    private static string MaskConnectionString(string? connectionString)
    {
        if (string.IsNullOrWhiteSpace(connectionString))
            return "[EMPTY]";

        // Ocultar password
        var masked = System.Text.RegularExpressions.Regex.Replace(
            connectionString,
            @"Password=([^;]+)",
            "Password=***",
            System.Text.RegularExpressions.RegexOptions.IgnoreCase);

        // Limitar longitud para logs
        return masked.Length > 150 ? masked.Substring(0, 150) + "..." : masked;
    }
}