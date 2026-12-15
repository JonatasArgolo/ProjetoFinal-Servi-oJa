using System.ComponentModel.DataAnnotations;

namespace projetoFinal.Models;

/// <summary>
/// Solicitação de serviço aberta por um cliente autenticado (RF06 / RN03).
/// </summary>
public class Solicitacao
{
    public int Id { get; set; }

    public int ClienteId { get; set; }
    public Usuario Cliente { get; set; } = null!;

    public int ServicoId { get; set; }
    public Servico Servico { get; set; } = null!;

    public int? PrestadorId { get; set; }
    public Prestador? Prestador { get; set; }

    [Required, MaxLength(2000)]
    public string Descricao { get; set; } = string.Empty;

    [Required, MaxLength(300)]
    public string Endereco { get; set; } = string.Empty;

    public UrgenciaSolicitacao Urgencia { get; set; } = UrgenciaSolicitacao.Media;

    [MaxLength(200)]
    public string? DisponibilidadeHorarios { get; set; }

    [MaxLength(1000)]
    public string? InformacoesAdicionais { get; set; }

    public DateTime DataCriacao { get; set; } = DateTime.UtcNow;

    public StatusSolicitacao Status { get; set; } = StatusSolicitacao.SolicitacaoEnviada;

    public ICollection<Resposta> Respostas { get; set; } = [];
    public ICollection<Anexo> Anexos { get; set; } = [];
    public ICollection<Orcamento> Orcamentos { get; set; } = [];
    public ICollection<HistoricoStatusSolicitacao> HistoricoStatus { get; set; } = [];
}
