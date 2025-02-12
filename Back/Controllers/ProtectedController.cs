using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Back.Controllers;

[ApiController]
[Route("api/[controller]")]
//[Authorize] // Solo usuarios autenticados pueden acceder
public class ProtectedController : ControllerBase
{
    [HttpGet("data")]
    public IActionResult GetData()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value; // Obtén el UID del usuario
        return Ok(new { Message = "You are authenticated", UserId = userId });
    }
}
