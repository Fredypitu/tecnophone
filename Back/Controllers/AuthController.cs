using System.Security.Claims;
using Back.Core.Entities;
using Back.Core.Services.Implementations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;

namespace Back.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly FirebaseAuthService _firebaseAuthService;

    public AuthController(FirebaseAuthService firebaseAuthService)
    {
        _firebaseAuthService = firebaseAuthService;
    }

    [HttpPost("validate")]
    public async Task<IActionResult> ValidateToken([FromBody] TokenRequest request)
    {
        if (request == null || string.IsNullOrEmpty(request.Token))
        {
            return BadRequest(new { Message = "Token is required" });
        }

        try
        {
            var user = await _firebaseAuthService.ValidateTokenAsync(request.Token);
            var userId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return Ok(new { UserId = userId, Message = "Token is valid" });
        }
        catch (SecurityTokenException ex)
        {
            return Unauthorized(new { Message = "Invalid token", Error = ex.Message });
        }
    }
}