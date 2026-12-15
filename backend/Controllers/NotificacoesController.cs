using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using projetoFinal.Data;
using projetoFinal.DTOs;

namespace projetoFinal.Controllers;

[Route("api/[controller]")]
[Authorize]
public class NotificacoesController : ApiControllerBase
{
    private readonly AppDbContext _db;
    private readonly IMapper _mapper;

    public NotificacoesController(AppDbContext db, IMapper mapper)
    {
        _db = db;
        _mapper = mapper;
    }

    [HttpGet]
    public async Task<IActionResult> ListarMinhas()
    {
        var usuarioId = GetUsuarioId();
        var notificacoes = await _db.Notificacoes
            .AsNoTracking()
            .Where(n => n.UsuarioId == usuarioId)
            .OrderByDescending(n => n.DataCriacao)
            .Take(30)
            .ToListAsync();

        return Ok(_mapper.Map<List<NotificacaoDto>>(notificacoes));
    }

    [HttpPatch("{id:int}/lida")]
    public async Task<IActionResult> MarcarComoLida(int id)
    {
        var usuarioId = GetUsuarioId();
        var notificacao = await _db.Notificacoes.FirstOrDefaultAsync(n => n.Id == id && n.UsuarioId == usuarioId);
        if (notificacao is null)
            return NotFound();

        notificacao.Lida = true;
        await _db.SaveChangesAsync();
        return Ok(_mapper.Map<NotificacaoDto>(notificacao));
    }

    [HttpPatch("ler-todas")]
    public async Task<IActionResult> MarcarTodasComoLidas()
    {
        var usuarioId = GetUsuarioId();
        await _db.Notificacoes
            .Where(n => n.UsuarioId == usuarioId && !n.Lida)
            .ExecuteUpdateAsync(s => s.SetProperty(n => n.Lida, true));

        return NoContent();
    }
}
