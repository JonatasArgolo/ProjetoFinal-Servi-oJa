using System.ComponentModel.DataAnnotations;

namespace projetoFinal.Models;

/// <summary>
/// Pergunta dinâmica exibida no questionário de acordo com a categoria do serviço (RF05).
/// </summary>
public class Pergunta
{
    public int Id { get; set; }

    public int CategoriaId { get; set; }
    public Categoria Categoria { get; set; } = null!;

    [Required, MaxLength(300)]
    public string Texto { get; set; } = string.Empty;

    public TipoRespostaPergunta TipoResposta { get; set; } = TipoRespostaPergunta.Texto;

    [MaxLength(1000)]
    public string? Opcoes { get; set; }

    public bool Obrigatoria { get; set; } = true;

    public int Ordem { get; set; }

    public ICollection<Resposta> Respostas { get; set; } = [];
}
