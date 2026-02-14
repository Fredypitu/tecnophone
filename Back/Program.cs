using Back.Core.Interfaces;
using Back.Core.Interfaces.SpecificEntityRepositoryInterfaces;
using Back.Core.Mappers;
using Back.Core.Services.Implementations;
using Back.Core.Services.Interfaces;
using Back.Infrastructure.Data;
using Back.Infrastructure.UnitOfWork;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// ===== DIAGNÓSTICO DE CONFIGURACIÓN =====
Console.WriteLine("╔════════════════════════════════════════════════════════════════╗");
Console.WriteLine("║           RAILWAY CONFIGURATION DIAGNOSTICS                    ║");
Console.WriteLine("╚════════════════════════════════════════════════════════════════╝");
Console.WriteLine();

// Mostrar todas las variables de entorno relevantes
Console.WriteLine("Environment Variables:");
Console.WriteLine($"   ASPNETCORE_ENVIRONMENT: {Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "[NOT SET]"}");
Console.WriteLine($"   DatabaseProvider: {Environment.GetEnvironmentVariable("DatabaseProvider") ?? "[NOT SET]"}");
Console.WriteLine($"   DATABASE_URL: {(string.IsNullOrEmpty(Environment.GetEnvironmentVariable("DATABASE_URL")) ? "[NOT SET]" : "***SET***")}");
Console.WriteLine($"   ConnectionStrings__DefaultConnection: {(string.IsNullOrEmpty(Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection")) ? "[NOT SET]" : "***SET***")}");
Console.WriteLine();

// Mostrar configuración desde appsettings
Console.WriteLine("Configuration from appsettings:");
Console.WriteLine($"   DatabaseProvider: {builder.Configuration["DatabaseProvider"] ?? "[NOT SET]"}");
Console.WriteLine($"   ConnectionStrings:DefaultConnection: {(string.IsNullOrEmpty(builder.Configuration["ConnectionStrings:DefaultConnection"]) ? "[NOT SET]" : "***SET***")}");
Console.WriteLine();

Console.WriteLine("════════════════════════════════════════════════════════════════");
Console.WriteLine();

// Add services to the container.
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();

builder.Services.AddScoped<IClienteService, ClienteService>();
builder.Services.AddScoped<IOrdenDeReparacionService, OrdenDeReparacionService>();
builder.Services.AddScoped<IFirebaseAuthService, FirebaseAuthService>();
// Token service removido temporalmente

builder.Services.AddAutoMapper(typeof(MapperProfile));

// Configurar base de datos según el proveedor
builder.Services.AddDatabaseProvider(builder.Configuration);

// Configuración de JWT simplificada - solo Firebase por ahora
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.Authority = builder.Configuration["Jwt:Issuer"];
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidateAudience = true,
            ValidAudience = builder.Configuration["Jwt:Audience"],
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromMinutes(5) // Permitir 5 minutos de diferencia
        };
    });

builder.Services.AddAuthorization();

builder.Services.AddScoped<FirebaseAuthService>();

builder.Logging.AddConsole();

builder.Services.AddControllers();

// Configuración CORS mejorada y segura
builder.Services.AddCors(options =>
{
    options.AddPolicy("SecureCorsPolicy", corsBuilder =>
    {
        var allowedOrigins = builder.Configuration.GetSection("AllowedOrigins").Get<string[]>() 
            ?? new[] { "http://localhost:4200" };
        
        corsBuilder
            .WithOrigins(allowedOrigins)
            .WithMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
            .WithHeaders("Content-Type", "Authorization", "X-Requested-With", "Accept", "Origin")
            .AllowCredentials()
            .WithExposedHeaders("Content-Disposition", "X-Total-Count")
            .SetPreflightMaxAge(TimeSpan.FromMinutes(10)); // Cache preflight por 10 minutos
    });
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Apply migrations automatically
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<ApplicationDbContext>();
        var logger = services.GetRequiredService<ILogger<Program>>();
        
        logger.LogInformation("Applying database migrations...");
        context.Database.Migrate();
        logger.LogInformation("Database migrations applied successfully.");
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "An error occurred while migrating the database.");
        throw;
    }
}

// Configure the HTTP request pipeline.
// Enable Swagger in all environments
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "Tecnophone API V1");
    c.RoutePrefix = "swagger";
    c.DocumentTitle = "Tecnophone API Documentation";
});

app.UseCors("SecureCorsPolicy");

app.UseHttpsRedirection();

// Health check endpoint
app.MapGet("/health", () => Results.Ok(new { status = "healthy", timestamp = DateTime.UtcNow }));

app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();