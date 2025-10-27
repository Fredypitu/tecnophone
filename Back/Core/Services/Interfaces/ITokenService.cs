using Back.Core.Entities;
using System.Security.Claims;

namespace Back.Core.Services.Interfaces;

public interface ITokenService
{
    Task<AuthResponse> GenerateTokensAsync(ClaimsPrincipal user, string? deviceInfo = null, string? ipAddress = null);
    Task<AuthResponse> RefreshTokenAsync(string refreshToken, string? deviceInfo = null, string? ipAddress = null);
    Task<bool> RevokeTokenAsync(string refreshToken);
    Task<bool> RevokeAllUserTokensAsync(string userId);
    Task CleanupExpiredTokensAsync();
}