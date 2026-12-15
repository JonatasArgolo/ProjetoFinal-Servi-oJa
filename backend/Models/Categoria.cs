using System.ComponentModel.DataAnnotations;

namespace projetoFinal.Models;

/// <summary>
/// Categoria que agrupa serviços e perguntas do questionário (RF02 / RF05).
/// </summary>
public class Categoria
{
    public int Id { get; set; }

    [Required, MaxLength(100)]
    public string Nome { get; set; } = string.Empty;

    [MaxLength(500)]
    public string Descricao { get; set; } = string.Empty;

    [MaxLength(80)]
    public string? Icone { get; set; }

    public ICollection<Servico> Servicos { get; set; } = [];
    public ICollection<Pergunta> Perguntas { get; set; } = [];
}
