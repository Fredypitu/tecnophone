using Back.Core.Entities;
using Back.Core.DTOs;
using Back.Core.Exceptions;
using Back.Core.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Back.Controllers;

[Route("api/[controller]")]
[ApiController]
public class ClientesController : ControllerBase
{
    private readonly IClienteService _clienteService;

    public ClientesController(IClienteService clienteService)
    {
        _clienteService = clienteService ?? throw new ArgumentNullException(nameof(clienteService));
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ClienteDto>>> GetClientes()
    {
        var clientes = await _clienteService.GetAllClientesAsync();
        return Ok(clientes);
    }

    [HttpGet("paginados")]
    [ProducesResponseType(typeof(PagedResponse<ClienteDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetPaginados([FromQuery] PaginationRequest request)
    {
        var pagedClientes = await _clienteService.GetClientesPaginadosAsync(request);
        return Ok(pagedClientes);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ClienteDto>> GetCliente(int id)
    {
        try
        {
            var cliente = await _clienteService.GetClienteByIdAsync(id);
            return Ok(cliente);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    [HttpPost]
    public async Task<ActionResult<ClienteDto>> CreateCliente(ClienteDto clienteDto)
    {
        try
        {
            await _clienteService.AddClienteAsync(clienteDto);
            return Ok(new { Message = "Cliente dado de alta con éxito", Cliente = clienteDto });
        }
        catch (CustomException ex)
        {
            return BadRequest(new { Message = ex.Message, ErrorType = ex.ErrorType });
        }
        catch (Exception)
        {
            return BadRequest(new { Message = "Ocurrió un error inesperado", ErrorType = "ERROR_DESCONOCIDO" });
        }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateCliente(int id, ClienteDto clienteDto)
    {
        if (id != clienteDto.ClienteId)
        {
            return BadRequest();
        }

        try
        {
            await _clienteService.UpdateClienteAsync(clienteDto);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteCliente(int id)
    {
        try
        {
            await _clienteService.DeleteClienteAsync(id);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }
}