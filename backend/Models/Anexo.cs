using System.ComponentModel.DataAnnotations;

namespace projetoFinal.Models;

/// <summary>
/// Arquivo (foto ou vídeo) anexado a uma solicitação de serviço (RF05 / RF06).
/// </summary>
public class Anexo
{
    public int Id { get; set; }

    public int SolicitacaoId { get; set; }
    public Solicitacao Solicitacao { get; set; } = null!;

    [Required, MaxLength(255)]
    public string NomeArquivo { get; set; } = string.Empty;

    [Required, MaxLength(500)]
    public string CaminhoArquivo { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string TipoArquivo { get; set; } = string.Empty;

    public DateTime DataUpload { get; set; } = DateTime.UtcNow;
}
