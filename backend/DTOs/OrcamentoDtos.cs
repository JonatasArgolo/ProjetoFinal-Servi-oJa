using System.ComponentModel.DataAnnotations;
using projetoFinal.Models;

namespace projetoFinal.DTOs;

public record CriarOrcamentoDto(
    [Required] int SolicitacaoId,
    [Required] int PrestadorId,
    [Range(1, 1000000)] decimal Valor,
    [Required, MaxLength(1000)] string DescricaoServico,
    [Required, MaxLength(100)] string PrazoEstimado,
    [Range(1, 90)] int ValidadeDias = 7
);

public record OrcamentoDto(
    int Id,
    int SolicitacaoId,
    int PrestadorId,
    string PrestadorNome,
    decimal Valor,
    string DescricaoServico,
    string PrazoEstimado,
    DateTime DataEmissao,
    DateTime Validade,
    StatusOrcamento Status,
    string StatusNome
);

public record ResponderOrcamentoDto(
    [Required] bool Aceitar,
    [MaxLength(500)] string? Observacao
);
