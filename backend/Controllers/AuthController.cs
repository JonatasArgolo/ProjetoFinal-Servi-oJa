using Microsoft.AspNetCore.Mvc;
using projetoFinal.DTOs;
using projetoFinal.Services;

namespace projetoFinal.Controllers;

[Route("api/[controller]")]
public class AuthController : ApiControllerBase
{
    private readonly AuthService _authService;

    public AuthController(AuthService authService)
    {
        _authService = authService;
    }

    /// <summary>
    /// Registra um novo usuário (Cliente ou Prestador) na plataforma.
    /// </summary>
    [HttpPost("registrar")]
    public async Task<IActionResult> Registrar([FromBody] RegistrarUsuarioDto dto) =>
        FromResult(await _authService.RegistrarAsync(dto));

    /// <summary>
    /// Autentica um usuário por e-mail e senha e retorna o token JWT.
    /// </summary>
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto) =>
        FromResult(await _authService.LoginAsync(dto));
}
