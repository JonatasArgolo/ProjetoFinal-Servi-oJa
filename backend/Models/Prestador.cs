using System.ComponentModel.DataAnnotations;

namespace projetoFinal.Models;

/// <summary>
/// Perfil profissional de um prestador de serviços vinculado a um usuário (RF08).
/// </summary>
public class Prestador
{
    public int Id { get; set; }

    public int UsuarioId { get; set; }
    public Usuario Usuario { get; set; } = null!;

    [MaxLength(500)]
    public string? FotoPerfilUrl { get; set; }

    [Required, MaxLength(1000)]
    public string Descricao { get; set; } = string.Empty;

    [Required, MaxLength(200)]
    public string Especialidade { get; set; } = string.Empty;

    [Required, MaxLength(200)]
    public string RegiaoAtendimento { get; set; } = string.Empty;

    [MaxLength(30)]
    public string? TelefoneContato { get; set; }

    public ICollection<Orcamento> Orcamentos { get; set; } = [];
    public ICollection<Solicitacao> SolicitacoesAtribuidas { get; set; } = [];
}
