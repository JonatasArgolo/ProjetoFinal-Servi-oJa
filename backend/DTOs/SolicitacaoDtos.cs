using System.ComponentModel.DataAnnotations;
using projetoFinal.Models;

namespace projetoFinal.DTOs;

public record RespostaInputDto(
    [Required] int PerguntaId,
    [Required, MaxLength(1000)] string Valor
);

public record RespostaDto(
    int Id,
    int PerguntaId,
    string PerguntaTexto,
    string Valor
);

public record AnexoDto(
    int Id,
    string NomeArquivo,
    string CaminhoArquivo,
    string TipoArquivo,
    DateTime DataUpload
);

public record HistoricoStatusDto(
    int Id,
    StatusSolicitacao? StatusAnterior,
    StatusSolicitacao StatusNovo,
    string StatusNovoNome,
    string? Observacao,
    string? AlteradoPorNome,
    DateTime DataAlteracao
);

public record CriarSolicitacaoDto(
    [Required] int ServicoId,
    [Required, MaxLength(2000)] string Descricao,
    [Required, MaxLength(300)] string Endereco,
    UrgenciaSolicitacao Urgencia,
    [MaxLength(200)] string? DisponibilidadeHorarios,
    [MaxLength(1000)] string? InformacoesAdicionais,
    List<RespostaInputDto>? Respostas
);

public record AtualizarStatusSolicitacaoDto(
    [Required] StatusSolicitacao Status,
    [MaxLength(500)] string? Observacao,
    int? PrestadorId
);

public record SolicitacaoDto(
    int Id,
    int ClienteId,
    string ClienteNome,
    string ClienteTelefone,
    int ServicoId,
    string ServicoNome,
    int CategoriaId,
    string CategoriaNome,
    int? PrestadorId,
    string? PrestadorNome,
    string? PrestadorTelefone,
    string Descricao,
    string Endereco,
    UrgenciaSolicitacao Urgencia,
    string UrgenciaNome,
    string? DisponibilidadeHorarios,
    string? InformacoesAdicionais,
    DateTime DataCriacao,
    StatusSolicitacao Status,
    string StatusNome,
    string WhatsAppLink,
    List<RespostaDto> Respostas,
    List<AnexoDto> Anexos,
    List<OrcamentoDto> Orcamentos,
    List<HistoricoStatusDto> HistoricoStatus
);
