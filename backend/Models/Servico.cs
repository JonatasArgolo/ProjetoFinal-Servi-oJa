using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace projetoFinal.Models;

/// <summary>
/// Serviço oferecido no catálogo público da plataforma (RF02).
/// </summary>
public class Servico
{
    public int Id { get; set; }

    public int CategoriaId { get; set; }
    public Categoria Categoria { get; set; } = null!;

    [Required, MaxLength(150)]
    public string Nome { get; set; } = string.Empty;

    [Required, MaxLength(1000)]
    public string Descricao { get; set; } = string.Empty;

    [Column(TypeName = "decimal(10,2)")]
    public decimal? PrecoBase { get; set; }

    public bool Ativo { get; set; } = true;

    public ICollection<Solicitacao> Solicitacoes { get; set; } = [];
}
