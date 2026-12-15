using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using projetoFinal.DTOs;
using projetoFinal.Services;

namespace projetoFinal.Controllers;

[Route("api/[controller]")]
[Authorize]
public class OrcamentosController : ApiControllerBase
{
    private readonly OrcamentoService _orcamentoService;

    public OrcamentosController(OrcamentoService orcamentoService)
    {
        _orcamentoService = orcamentoService;
    }

    [HttpGet("solicitacao/{solicitacaoId:int}")]
    public async Task<IActionResult> ListarPorSolicitacao(int solicitacaoId) =>
        Ok(await _orcamentoService.ListarPorSolicitacaoAsync(solicitacaoId));

    [HttpPost]
    [Authorize(Roles = "Admin,Prestador")]
    public async Task<IActionResult> Criar([FromBody] CriarOrcamentoDto dto) =>
        FromResult(await _orcamentoService.CriarAsync(GetUsuarioId(), GetTipoUsuario(), dto));

    [HttpPost("{id:int}/responder")]
    public async Task<IActionResult> Responder(int id, [FromBody] ResponderOrcamentoDto dto) =>
        FromResult(await _orcamentoService.ResponderAsync(id, GetUsuarioId(), GetTipoUsuario(), dto));
}
