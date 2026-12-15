using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using projetoFinal.DTOs;
using projetoFinal.Services;

namespace projetoFinal.Controllers;

[Route("api/[controller]")]
public class ServicosController : ApiControllerBase
{
    private readonly CatalogoService _catalogoService;

    public ServicosController(CatalogoService catalogoService)
    {
        _catalogoService = catalogoService;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> Listar([FromQuery] string? busca, [FromQuery] int? categoriaId, [FromQuery] bool incluirInativos = false)
    {
        var mostrarInativos = incluirInativos && User.IsInRole("Admin");
        return Ok(await _catalogoService.ListarServicosAsync(busca, categoriaId, mostrarInativos));
    }

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> ObterPorId(int id) =>
        FromResult(await _catalogoService.ObterServicoPorIdAsync(id));

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Criar([FromBody] CriarServicoDto dto) =>
        FromResult(await _catalogoService.CriarServicoAsync(dto));

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Atualizar(int id, [FromBody] CriarServicoDto dto) =>
        FromResult(await _catalogoService.AtualizarServicoAsync(id, dto));
}
