using System.ComponentModel.DataAnnotations;

namespace projetoFinal.Models;

/// <summary>
/// Registro de alterações de status de uma solicitação para rastreabilidade (RF10 / RN08).
/// </summary>
public class HistoricoStatusSolicitacao
{
    public int Id { get; set; }

    public int SolicitacaoId { get; set; }
    public Solicitacao Solicitacao { get; set; } = null!;

    public StatusSolicitacao? StatusAnterior { get; set; }
    public StatusSolicitacao StatusNovo { get; set; }

    [MaxLength(500)]
    public string? Observacao { get; set; }

    public int? AlteradoPorUsuarioId { get; set; }
    public Usuario? AlteradoPorUsuario { get; set; }

    public DateTime DataAlteracao { get; set; } = DateTime.UtcNow;
}
