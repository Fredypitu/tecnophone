using Back.Core.Entities;
using Back.Core.Services.Interfaces;
using Back.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace Back.Core.Services.Implementations;

public class TokenService : ITokenService
{
    private readonly ApplicationDbContext _context;
    private readonly IConfiguration _configuration;
    private readonly ILogger<TokenService> _logger;

    public TokenService(ApplicationDbContext context, IConfiguration configuration, ILogger<TokenService> logger)
    {
        _context = context;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task<AuthResponse> GenerateTokensAsync(ClaimsPrincipal user, string? deviceInfo = null, string? ipAddress = null)
    {
        var userId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value 
                    ?? user.FindFirst("user_id")?.Value 
                    ?? throw new ArgumentException("User ID not found in claims");

        var email = user.FindFirst(ClaimTypes.Email)?.Value 
                   ?? user.FindFirst("email")?.Value;

        // Generar Access Token (1 hora)
        var accessToken = GenerateAccessToken(user);
        var accessTokenExpiry = DateTime.UtcNow.AddHours(1);

        // Generar Refresh Token (30 días)
        var refreshToken = GenerateRefreshToken();
        var refreshTokenExpiry = DateTime.UtcNow.AddDays(30);

        // Guardar refresh token en base de datos
        var refreshTokenEntity = new RefreshToken
        {
            Token = refreshToken,
            UserId = userId,
            ExpiryDate = refreshTokenExpiry,
            DeviceInfo = deviceInfo,
            IpAddress = ipAddress,
            IsRevoked = false
        };

        _context.RefreshTokens.Add(refreshTokenEntity);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Generated new tokens for user {UserId}", userId);

        return new AuthResponse
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            AccessTokenExpiry = accessTokenExpiry,
            RefreshTokenExpiry = refreshTokenExpiry,
            UserId = userId,
            Email = email
        };
    }

    public async Task<AuthResponse> RefreshTokenAsync(string refreshToken, string? deviceInfo = null, string? ipAddress = null)
    {
        var tokenEntity = await _context.RefreshTokens
            .FirstOrDefaultAsync(rt => rt.Token == refreshToken && !rt.IsRevoked);

        if (tokenEntity == null)
        {
            throw new SecurityTokenException("Invalid refresh token");
        }

        if (tokenEntity.ExpiryDate <= DateTime.UtcNow)
        {
            // Marcar como revocado si está expirado
            tokenEntity.IsRevoked = true;
            await _context.SaveChangesAsync();
            throw new SecurityTokenException("Refresh token expired");
        }

        // Crear claims para el nuevo access token
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, tokenEntity.UserId),
            new Claim("user_id", tokenEntity.UserId),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new Claim(JwtRegisteredClaimNames.Iat, DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString(), ClaimValueTypes.Integer64)
        };

        var claimsPrincipal = new ClaimsPrincipal(new ClaimsIdentity(claims));

        // Revocar el refresh token actual
        tokenEntity.IsRevoked = true;
        await _context.SaveChangesAsync();

        // Generar nuevos tokens
        var newTokens = await GenerateTokensAsync(claimsPrincipal, deviceInfo, ipAddress);

        _logger.LogInformation("Refreshed tokens for user {UserId}", tokenEntity.UserId);

        return newTokens;
    }

    public async Task<bool> RevokeTokenAsync(string refreshToken)
    {
        var tokenEntity = await _context.RefreshTokens
            .FirstOrDefaultAsync(rt => rt.Token == refreshToken);

        if (tokenEntity == null)
        {
            return false;
        }

        tokenEntity.IsRevoked = true;
        await _context.SaveChangesAsync();

        _logger.LogInformation("Revoked refresh token for user {UserId}", tokenEntity.UserId);
        return true;
    }

    public async Task<bool> RevokeAllUserTokensAsync(string userId)
    {
        var userTokens = await _context.RefreshTokens
            .Where(rt => rt.UserId == userId && !rt.IsRevoked)
            .ToListAsync();

        foreach (var token in userTokens)
        {
            token.IsRevoked = true;
        }

        await _context.SaveChangesAsync();

        _logger.LogInformation("Revoked all tokens for user {UserId}", userId);
        return true;
    }

    public async Task CleanupExpiredTokensAsync()
    {
        var expiredTokens = await _context.RefreshTokens
            .Where(rt => rt.ExpiryDate <= DateTime.UtcNow || rt.IsRevoked)
            .ToListAsync();

        _context.RefreshTokens.RemoveRange(expiredTokens);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Cleaned up {Count} expired/revoked tokens", expiredTokens.Count);
    }

    private string GenerateAccessToken(ClaimsPrincipal user)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:SecretKey"] ?? "your-super-secret-key-that-is-at-least-32-characters-long"));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = user.Claims.ToList();
        
        // Agregar claims adicionales
        claims.Add(new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()));
        claims.Add(new Claim(JwtRegisteredClaimNames.Iat, DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString(), ClaimValueTypes.Integer64));

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(1),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static string GenerateRefreshToken()
    {
        var randomBytes = new byte[64];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(randomBytes);
        return Convert.ToBase64String(randomBytes);
    }
}