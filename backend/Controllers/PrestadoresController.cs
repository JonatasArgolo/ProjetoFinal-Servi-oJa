using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using projetoFinal.Data;
using projetoFinal.DTOs;
using projetoFinal.Models;

namespace projetoFinal.Controllers;

[Route("api/[controller]")]
public class PrestadoresController : ApiControllerBase
{
    private readonly AppDbContext _db;
    private readonly IMapper _mapper;

    public PrestadoresController(AppDbContext db, IMapper mapper)
    {
        _db = db;
        _mapper = mapper;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> Listar([FromQuery] string? busca)
    {
        var query = _db.Prestadores
            .AsNoTracking()
            .Include(p => p.Usuario)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(busca))
        {
            var termo = busca.Trim().ToLower();
            query = query.Where(p =>
                p.Usuario.Nome.ToLower().Contains(termo) ||
                p.Especialidade.ToLower().Contains(termo) ||
                p.RegiaoAtendimento.ToLower().Contains(termo));
        }

        var prestadores = await query.OrderBy(p => p.Usuario.Nome).ToListAsync();
        return Ok(_mapper.Map<List<PrestadorDto>>(prestadores));
    }

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> ObterPorId(int id)
    {
        var prestador = await _db.Prestadores
            .AsNoTracking()
            .Include(p => p.Usuario)
            .FirstOrDefaultAsync(p => p.Id == id);

        return prestador is null
            ? NotFound(new { erro = "Prestador não encontrado." })
            : Ok(_mapper.Map<PrestadorDto>(prestador));
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Criar([FromBody] CriarPrestadorDto dto)
    {
        var usuario = await _db.Usuarios.FindAsync(dto.UsuarioId);
        if (usuario is null)
            return BadRequest(new { erro = "Usuário informado não encontrado." });

        if (await _db.Prestadores.AnyAsync(p => p.UsuarioId == dto.UsuarioId))
            return Conflict(new { erro = "Este usuário já possui perfil de prestador." });

        usuario.TipoUsuario = TipoUsuario.Prestador;
        var prestador = new Prestador
        {
            UsuarioId = dto.UsuarioId,
            FotoPerfilUrl = dto.FotoPerfilUrl?.Trim(),
            Descricao = dto.Descricao.Trim(),
            Especialidade = dto.Especialidade.Trim(),
            RegiaoAtendimento = dto.RegiaoAtendimento.Trim(),
            TelefoneContato = dto.TelefoneContato?.Trim() ?? usuario.Telefone
        };

        _db.Prestadores.Add(prestador);
        await _db.SaveChangesAsync();
        prestador.Usuario = usuario;

        return StatusCode(201, _mapper.Map<PrestadorDto>(prestador));
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin,Prestador")]
    public async Task<IActionResult> Atualizar(int id, [FromBody] AtualizarPrestadorDto dto)
    {
        var prestador = await _db.Prestadores
            .Include(p => p.Usuario)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (prestador is null)
            return NotFound(new { erro = "Prestador não encontrado." });

        if (GetTipoUsuario() == TipoUsuario.Prestador && prestador.UsuarioId != GetUsuarioId())
            return Forbid();

        prestador.FotoPerfilUrl = dto.FotoPerfilUrl?.Trim();
        prestador.Descricao = dto.Descricao.Trim();
        prestador.Especialidade = dto.Especialidade.Trim();
        prestador.RegiaoAtendimento = dto.RegiaoAtendimento.Trim();
        prestador.TelefoneContato = dto.TelefoneContato?.Trim() ?? prestador.TelefoneContato;

        await _db.SaveChangesAsync();
        return Ok(_mapper.Map<PrestadorDto>(prestador));
    }
}
