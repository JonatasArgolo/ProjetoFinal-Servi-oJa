using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using projetoFinal.Data;
using projetoFinal.DTOs;

namespace projetoFinal.Controllers;

[Route("api/[controller]")]
[Authorize]
public class UsuariosController : ApiControllerBase
{
    private readonly AppDbContext _db;
    private readonly IMapper _mapper;

    public UsuariosController(AppDbContext db, IMapper mapper)
    {
        _db = db;
        _mapper = mapper;
    }

    [HttpGet("me")]
    public async Task<IActionResult> MeuPerfil()
    {
        var usuario = await _db.Usuarios
            .AsNoTracking()
            .Include(u => u.Prestador)
            .FirstOrDefaultAsync(u => u.Id == GetUsuarioId());

        return usuario is null ? NotFound() : Ok(_mapper.Map<UsuarioDto>(usuario));
    }

    [HttpPut("me")]
    public async Task<IActionResult> AtualizarMeuPerfil([FromBody] AtualizarUsuarioDto dto)
    {
        var usuario = await _db.Usuarios
            .Include(u => u.Prestador)
            .FirstOrDefaultAsync(u => u.Id == GetUsuarioId());

        if (usuario is null)
            return NotFound();

        usuario.Nome = dto.Nome.Trim();
        usuario.Telefone = dto.Telefone.Trim();
        usuario.Endereco = dto.Endereco?.Trim();
        await _db.SaveChangesAsync();

        return Ok(_mapper.Map<UsuarioDto>(usuario));
    }

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ListarTodos()
    {
        var usuarios = await _db.Usuarios
            .AsNoTracking()
            .Include(u => u.Prestador)
            .OrderByDescending(u => u.DataCadastro)
            .ToListAsync();

        return Ok(_mapper.Map<List<UsuarioDto>>(usuarios));
    }
}
