using System.ComponentModel.DataAnnotations;

namespace projetoFinal.Models;

/// <summary>
/// Notificação interna exibida para o usuário na plataforma (RF13).
/// </summary>
public class Notificacao
{
    public int Id { get; set; }

    public int UsuarioId { get; set; }
    public Usuario Usuario { get; set; } = null!;

    public int? SolicitacaoId { get; set; }

    [Required, MaxLength(150)]
    public string Titulo { get; set; } = string.Empty;

    [Required, MaxLength(500)]
    public string Mensagem { get; set; } = string.Empty;

    public DateTime DataCriacao { get; set; } = DateTime.UtcNow;

    public bool Lida { get; set; } = false;
}
