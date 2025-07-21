using AutoMapper;
using Back.Core.DTOs;
using Back.Core.Entities;
using Back.Core.Enums;
using Back.Core.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Back.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdenDeReparacionController : ControllerBase
{
    private readonly IOrdenDeReparacionService _ordenService;
    private readonly IMapper _mapper;

    public OrdenDeReparacionController(IOrdenDeReparacionService ordenService, IMapper mapper)
    {
        _ordenService = ordenService ?? throw new ArgumentNullException(nameof(ordenService));
        _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<OrdenDeReparacionDto>>> GetAll()
    {
        var ordenes = await _ordenService.GetAllOrdenesAsync(); // Esto devolverá una lista vacía si no hay órdenes, no una excepción.
        return Ok(ordenes);
    }


    [HttpGet("paginados")]
    [ProducesResponseType(typeof(PagedResponse<OrdenDeReparacionDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetPaginados([FromQuery] PaginationRequest request)
    {
        var pagedOrdenes = await _ordenService.GetOrdenesDeReparacionPaginadosAsync(request);
        return Ok(pagedOrdenes);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<OrdenDeReparacionDto>> GetById(int id)
    {
        try
        {
            var orden = await _ordenService.GetOrdenByIdAsync(id);
            return Ok(orden);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { Message = ex.Message });
        }
    }

    [HttpPost]
    public async Task<IActionResult> CreateOrden([FromBody] CreateOrdenDto createOrdenDto)
    {
        if (createOrdenDto == null)
        {
            return BadRequest("El DTO de la orden no puede ser nulo.");
        }

        try
        {
            var createdOrden = await _ordenService.AddOrdenAsync(createOrdenDto);

            // Retorna 201 Created con la ubicación del nuevo recurso y el objeto creado.
            return CreatedAtAction(nameof(GetById), new { id = createdOrden.OrdenDeReparacionId }, createdOrden);
        }
        catch (ArgumentException ex)
        {
            // Captura errores de validación de negocio específicos del servicio.
            return BadRequest(new { Message = ex.Message });
        }
        catch (Exception ex)
        {
            // Es una buena práctica no exponer mensajes de excepción internos en producción.
            return StatusCode(500, "Ocurrió un error interno al crear la orden.");
        }
    }

    [HttpPut("celular/{id}")]
    public async Task<IActionResult> UpdateCelular(int id, [FromBody] OrdenDeReparacionCelularDto celularDto)
    {
        try
        {
            await _ordenService.UpdateCelularAsync(id, celularDto);
            return NoContent(); // Respuesta estándar para una actualización exitosa
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { Message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { Message = ex.Message });
        }
    }

    [HttpPut("pc/{id}")]
    public async Task<IActionResult> UpdatePc(int id, [FromBody] OrdenDeReparacionPcDto pcDto)
    {
        try
        {
            await _ordenService.UpdatePcAsync(id, pcDto);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { Message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { Message = ex.Message });
        }
    }


    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        try
        {
            await _ordenService.DeleteOrdenAsync(id);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { Message = ex.Message });
        }
    }
}
