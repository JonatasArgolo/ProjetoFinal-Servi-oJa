using System.ComponentModel.DataAnnotations;
using projetoFinal.Models;

namespace projetoFinal.DTOs;

public record RegistrarUsuarioDto(
    [Required, MaxLength(150)] string Nome,
    [Required, EmailAddress, MaxLength(180)] string Email,
    [Required, MinLength(6), MaxLength(100)] string Senha,
    [Required, MaxLength(30)] string Telefone,
    [MaxLength(250)] string? Endereco,
    TipoUsuario TipoUsuario = TipoUsuario.Cliente,
    [MaxLength(200)] string? Especialidade = null,
    [MaxLength(1000)] string? DescricaoProfissional = null,
    [MaxLength(200)] string? RegiaoAtendimento = null
);

public record LoginDto(
    [Required, EmailAddress] string Email,
    [Required] string Senha
);

public record UsuarioDto(
    int Id,
    string Nome,
    string Email,
    string Telefone,
    string? Endereco,
    TipoUsuario TipoUsuario,
    string TipoUsuarioNome,
    DateTime DataCadastro,
    bool Ativo,
    int? PrestadorId
);

public record AuthResponseDto(
    string Token,
    DateTime ExpiraEm,
    UsuarioDto Usuario
);

public record AtualizarUsuarioDto(
    [Required, MaxLength(150)] string Nome,
    [Required, MaxLength(30)] string Telefone,
    [MaxLength(250)] string? Endereco
);
