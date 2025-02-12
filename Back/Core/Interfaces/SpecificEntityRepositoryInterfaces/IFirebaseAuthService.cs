using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace Back.Core.Interfaces.SpecificEntityRepositoryInterfaces;

public interface IFirebaseAuthService
{
    public Task <ClaimsPrincipal> ValidateTokenAsync(string token);
}
