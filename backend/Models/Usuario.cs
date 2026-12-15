using System.ComponentModel.DataAnnotations;

namespace projetoFinal.Models;

/// <summary>
/// Representa um usuário cadastrado na plataforma (Cliente, Prestador ou Admin).
/// </summary>
public class Usuario
{
    public int Id { get; set; }

    [Required, MaxLength(150)]
    public string Nome { get; set; } = string.Empty;

    [Required, MaxLength(180)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string SenhaHash { get; set; } = string.Empty;

    [Required, MaxLength(30)]
    public string Telefone { get; set; } = string.Empty;

    [MaxLength(250)]
    public string? Endereco { get; set; }

    public TipoUsuario TipoUsuario { get; set; } = TipoUsuario.Cliente;

    public DateTime DataCadastro { get; set; } = DateTime.UtcNow;

    public bool Ativo { get; set; } = true;

    public Prestador? Prestador { get; set; }
    public ICollection<Solicitacao> Solicitacoes { get; set; } = [];
    public ICollection<Notificacao> Notificacoes { get; set; } = [];
}
