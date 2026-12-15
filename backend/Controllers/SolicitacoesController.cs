using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using projetoFinal.DTOs;
using projetoFinal.Models;
using projetoFinal.Services;

namespace projetoFinal.Controllers;

[Route("api/[controller]")]
[Authorize]
public class SolicitacoesController : ApiControllerBase
{
    private readonly SolicitacaoService _solicitacaoService;

    public SolicitacoesController(SolicitacaoService solicitacaoService)
    {
        _solicitacaoService = solicitacaoService;
    }

    [HttpGet]
    public async Task<IActionResult> Listar([FromQuery] StatusSolicitacao? status) =>
        Ok(await _solicitacaoService.ListarAsync(GetUsuarioId(), GetTipoUsuario(), status));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> ObterPorId(int id) =>
        FromResult(await _solicitacaoService.ObterPorIdAsync(id, GetUsuarioId(), GetTipoUsuario()));

    [HttpPost]
    public async Task<IActionResult> Criar([FromBody] CriarSolicitacaoDto dto) =>
        FromResult(await _solicitacaoService.CriarAsync(GetUsuarioId(), dto));

    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> AtualizarStatus(int id, [FromBody] AtualizarStatusSolicitacaoDto dto) =>
        FromResult(await _solicitacaoService.AtualizarStatusAsync(id, GetUsuarioId(), GetTipoUsuario(), dto));

    [HttpPost("{id:int}/anexos")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> UploadAnexo(int id, IFormFile arquivo) =>
        FromResult(await _solicitacaoService.AdicionarAnexoAsync(id, GetUsuarioId(), GetTipoUsuario(), arquivo));
}
