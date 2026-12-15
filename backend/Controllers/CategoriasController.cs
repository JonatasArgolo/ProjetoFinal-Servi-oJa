using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using projetoFinal.DTOs;
using projetoFinal.Services;

namespace projetoFinal.Controllers;

[Route("api/[controller]")]
public class CategoriasController : ApiControllerBase
{
    private readonly CatalogoService _catalogoService;

    public CategoriasController(CatalogoService catalogoService)
    {
        _catalogoService = catalogoService;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> Listar() =>
        Ok(await _catalogoService.ListarCategoriasAsync());

    [HttpGet("{id:int}/perguntas")]
    [AllowAnonymous]
    public async Task<IActionResult> ListarPerguntas(int id) =>
        Ok(await _catalogoService.ListarPerguntasPorCategoriaAsync(id));

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Criar([FromBody] CriarCategoriaDto dto) =>
        FromResult(await _catalogoService.CriarCategoriaAsync(dto));

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Atualizar(int id, [FromBody] CriarCategoriaDto dto) =>
        FromResult(await _catalogoService.AtualizarCategoriaAsync(id, dto));

    [HttpPost("{id:int}/perguntas")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CriarPergunta(int id, [FromBody] CriarPerguntaDto dto) =>
        FromResult(await _catalogoService.CriarPerguntaAsync(dto with { CategoriaId = id }));
}
