using System.ComponentModel.DataAnnotations;

namespace projetoFinal.DTOs;

public record PrestadorDto(
    int Id,
    int UsuarioId,
    string Nome,
    string Email,
    string TelefoneContato,
    string? FotoPerfilUrl,
    string Descricao,
    string Especialidade,
    string RegiaoAtendimento
);

public record CriarPrestadorDto(
    [Required] int UsuarioId,
    [MaxLength(500)] string? FotoPerfilUrl,
    [Required, MaxLength(1000)] string Descricao,
    [Required, MaxLength(200)] string Especialidade,
    [Required, MaxLength(200)] string RegiaoAtendimento,
    [MaxLength(30)] string? TelefoneContato
);

public record AtualizarPrestadorDto(
    [MaxLength(500)] string? FotoPerfilUrl,
    [Required, MaxLength(1000)] string Descricao,
    [Required, MaxLength(200)] string Especialidade,
    [Required, MaxLength(200)] string RegiaoAtendimento,
    [MaxLength(30)] string? TelefoneContato
);
