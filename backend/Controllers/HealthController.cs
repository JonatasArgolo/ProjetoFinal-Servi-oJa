using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using projetoFinal.Data;

namespace projetoFinal.Controllers;

[Route("api/[controller]")]
public class HealthController : ApiControllerBase
{
    private readonly AppDbContext _db;

    public HealthController(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// Verifica a disponibilidade da API e a conexão com o banco de dados MySQL.
    /// </summary>
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> Verificar()
    {
        var bancoConectado = await _db.Database.CanConnectAsync();
        return Ok(new
        {
            status = bancoConectado ? "Healthy" : "Degraded",
            database = bancoConectado ? "Connected" : "Disconnected",
            timestamp = DateTime.UtcNow
        });
    }
}
