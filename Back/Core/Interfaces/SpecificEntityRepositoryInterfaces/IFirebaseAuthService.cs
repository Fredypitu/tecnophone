using System.Security.Claims;

namespace Back.Core.Interfaces.SpecificEntityRepositoryInterfaces;

public interface IFirebaseAuthService
{
    public Task <ClaimsPrincipal> ValidateTokenAsync(string token);
}
