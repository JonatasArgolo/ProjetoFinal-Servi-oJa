using System.ComponentModel.DataAnnotations;
using projetoFinal.Models;

namespace projetoFinal.DTOs;

public record CategoriaDto(
    int Id,
    string Nome,
    string Descricao,
    string? Icone,
    int TotalServicos
);

public record CriarCategoriaDto(
    [Required, MaxLength(100)] string Nome,
    [MaxLength(500)] string Descricao,
    [MaxLength(80)] string? Icone
);

public record ServicoDto(
    int Id,
    int CategoriaId,
    string CategoriaNome,
    string Nome,
    string Descricao,
    decimal? PrecoBase,
    bool Ativo
);

public record CriarServicoDto(
    [Required] int CategoriaId,
    [Required, MaxLength(150)] string Nome,
    [Required, MaxLength(1000)] string Descricao,
    decimal? PrecoBase,
    bool Ativo = true
);

public record PerguntaDto(
    int Id,
    int CategoriaId,
    string Texto,
    TipoRespostaPergunta TipoResposta,
    List<string> Opcoes,
    bool Obrigatoria,
    int Ordem
);

public record CriarPerguntaDto(
    [Required] int CategoriaId,
    [Required, MaxLength(300)] string Texto,
    TipoRespostaPergunta TipoResposta,
    string? Opcoes,
    bool Obrigatoria = true,
    int Ordem = 1
);
