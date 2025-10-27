using System.Security.Claims;
using Back.Core.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;

namespace Back.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly FirebaseAuthService _firebaseAuthService;
    private readonly ILogger<AuthController> _logger;

    public AuthController(FirebaseAuthService firebaseAuthService, ILogger<AuthController> logger)
    {
        _firebaseAuthService = firebaseAuthService;
        _logger = logger;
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
            var email = user.FindFirst(ClaimTypes.Email)?.Value;
            
            _logger.LogInformation("Token validated for user {UserId}", userId);
            
            return Ok(new { 
                UserId = userId, 
                Email = email,
                Message = "Token is valid" 
            });
        }
        catch (SecurityTokenException ex)
        {
            _logger.LogWarning("Invalid token: {Error}", ex.Message);
            return Unauthorized(new { Message = "Invalid token", Error = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error validating token");
            return StatusCode(500, new { Message = "Internal server error" });
        }
    }
}