using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace projetoFinal.Models;

/// <summary>
/// Orçamento emitido para uma solicitação de serviço (RF09 / RN04 / RN05).
/// </summary>
public class Orcamento
{
    public int Id { get; set; }

    public int SolicitacaoId { get; set; }
    public Solicitacao Solicitacao { get; set; } = null!;

    public int PrestadorId { get; set; }
    public Prestador Prestador { get; set; } = null!;

    [Column(TypeName = "decimal(10,2)")]
    public decimal Valor { get; set; }

    [Required, MaxLength(1000)]
    public string DescricaoServico { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string PrazoEstimado { get; set; } = string.Empty;

    public DateTime DataEmissao { get; set; } = DateTime.UtcNow;

    public DateTime Validade { get; set; }

    public StatusOrcamento Status { get; set; } = StatusOrcamento.Pendente;
}
