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
    public async Task<IActionResult> CreateOrden([FromBody] OrdenDeReparacionDto ordenDto)
    {
        if (ordenDto == null)
        {
            return BadRequest("El DTO de la orden no puede ser nulo.");
        }

        try
        {
            if (ordenDto.TipoDeOrden == TipoDeOrden.Celular)
            {
                var celularDto = _mapper.Map<OrdenDeReparacionCelularDto>(ordenDto);
                await _ordenService.AddOrdenCelularAsync(celularDto);
            }
            else if (ordenDto.TipoDeOrden == TipoDeOrden.Pc)
            {
                var pcDto = _mapper.Map<OrdenDeReparacionPcDto>(ordenDto);
                await _ordenService.AddOrdenPcAsync(pcDto);
            }
            else
            {
                return BadRequest("Tipo de orden no válido.");
            }

            return Ok();
        }
        catch (Exception ex)
        {
            return StatusCode(500, ex.Message);
        }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateOrden(int id, [FromBody] OrdenDeReparacionDto ordenDto)
    {
        // Asumo que tu OrdenDeReparacionDto tiene una propiedad 'Id'
        if (id != ordenDto.OrdenDeReparacionId)
        {
            return BadRequest(new { Message = "El ID de la ruta no coincide con el ID del cuerpo de la solicitud." });
        }

        try
        {
            await _ordenService.UpdateOrdenAsync(ordenDto);
            return NoContent(); // Respuesta estándar para una actualización exitosa
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { Message = ex.Message });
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
