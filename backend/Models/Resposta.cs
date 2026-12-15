using System.ComponentModel.DataAnnotations;

namespace projetoFinal.Models;

/// <summary>
/// Resposta fornecida pelo cliente a uma pergunta dinâmica do questionário (RF05).
/// </summary>
public class Resposta
{
    public int Id { get; set; }

    public int SolicitacaoId { get; set; }
    public Solicitacao Solicitacao { get; set; } = null!;

    public int PerguntaId { get; set; }
    public Pergunta Pergunta { get; set; } = null!;

    [Required, MaxLength(1000)]
    public string Valor { get; set; } = string.Empty;
}
