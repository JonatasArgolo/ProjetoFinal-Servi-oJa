using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using projetoFinal.Models;
using projetoFinal.Services;

namespace projetoFinal.Controllers;

/// <summary>
/// Classe base para padronizar extração de claims JWT e respostas HTTP dos Controllers.
/// </summary>
[ApiController]
public abstract class ApiControllerBase : ControllerBase
{
    protected int GetUsuarioId()
    {
        var claim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(claim, out var id) ? id : 0;
    }

    protected TipoUsuario GetTipoUsuario()
    {
        var role = User.FindFirstValue(ClaimTypes.Role);
        return Enum.TryParse<TipoUsuario>(role, out var tipo) ? tipo : TipoUsuario.Cliente;
    }

    protected IActionResult FromResult<T>(ServiceResult<T> result)
    {
        if (result.Sucesso)
            return StatusCode(result.StatusCode, result.Dados);

        return StatusCode(result.StatusCode, new { erro = result.Erro });
    }
}
