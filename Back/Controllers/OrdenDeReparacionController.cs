using Back.Core.DTOs;
using Back.Core.Enums;
using Back.Core.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;

namespace Back.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdenDeReparacionController : ControllerBase
{
    private readonly IOrdenDeReparacionService _ordenService;

    public OrdenDeReparacionController(IOrdenDeReparacionService ordenService)
    {
        _ordenService = ordenService ?? throw new ArgumentNullException(nameof(ordenService));
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<OrdenDeReparacionDto>>> GetAll()
    {
        var ordenes = await _ordenService.GetAllOrdenesAsync();
         try
        {
            return Ok(ordenes);
        }
        catch (Exception) {
         return BadRequest(new { Message = "No existen ordenes" });   
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<OrdenDeReparacionDto>> GetById(int id)
    {
        var orden = await _ordenService.GetOrdenByIdAsync(id);
        if (orden == null)
        {
           return BadRequest(new { Message = "No existen ordenes" });
        }
        return Ok(orden);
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
                // Convertir el DTO base en un DTO específico para Celular
            var celularDto = JsonConvert.DeserializeObject<OrdenDeReparacionCelularDto>(JsonConvert.SerializeObject(ordenDto));
            await _ordenService.AddOrdenCelularAsync(celularDto);
            }
            else if (ordenDto.TipoDeOrden == TipoDeOrden.Pc)
            {
                // Convertir el DTO base en un DTO específico para Pc
                var pcDto = JsonConvert.DeserializeObject<OrdenDeReparacionPcDto>(JsonConvert.SerializeObject(ordenDto));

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
/*     public async Task<ActionResult> Add(OrdenDeReparacionDto ordenDto)
    {
        await _ordenService.AddOrdenAsync(ordenDto);
        return CreatedAtAction(nameof(GetById), new { id = ordenDto }, ordenDto);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult> Update(int id, OrdenDeReparacionDto ordenDto)
    {
    if (ordenDto == null) // Validar que el DTO no sea nulo
    {
        return BadRequest("El DTO del cliente no puede ser nulo.");
    }

        await _ordenService.UpdateOrdenAsync(ordenDto);
        return NoContent();
    } */

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        await _ordenService.DeleteOrdenAsync(id);
        return NoContent();
    }
}
