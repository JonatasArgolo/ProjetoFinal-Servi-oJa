using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using AutoMapper;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using projetoFinal.Data;
using projetoFinal.DTOs;
using projetoFinal.Models;

namespace projetoFinal.Services;

/// <summary>
/// Regras de cadastro, autenticação e geração de tokens JWT (RF03 / RF04 / RNF01).
/// </summary>
public class AuthService
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;
    private readonly IMapper _mapper;

    public AuthService(AppDbContext db, IConfiguration config, IMapper mapper)
    {
        _db = db;
        _config = config;
        _mapper = mapper;
    }

    public async Task<ServiceResult<AuthResponseDto>> RegistrarAsync(RegistrarUsuarioDto dto)
    {
        var emailNormalizado = dto.Email.Trim().ToLowerInvariant();
        if (await _db.Usuarios.AnyAsync(u => u.Email == emailNormalizado))
            return ServiceResult<AuthResponseDto>.Conflict("Já existe um usuário cadastrado com este e-mail.");

        // Segurança: nunca permitir auto-cadastro como Administrador via endpoint público (RN07).
        var tipoPermitido = dto.TipoUsuario == TipoUsuario.Prestador
            ? TipoUsuario.Prestador
            : TipoUsuario.Cliente;

        var usuario = new Usuario
        {
            Nome = dto.Nome.Trim(),
            Email = emailNormalizado,
            SenhaHash = BCrypt.Net.BCrypt.HashPassword(dto.Senha),
            Telefone = dto.Telefone.Trim(),
            Endereco = dto.Endereco?.Trim(),
            TipoUsuario = tipoPermitido,
            DataCadastro = DateTime.UtcNow
        };

        _db.Usuarios.Add(usuario);
        await _db.SaveChangesAsync();

        if (tipoPermitido == TipoUsuario.Prestador)
        {
            var prestador = new Prestador
            {
                UsuarioId = usuario.Id,
                Especialidade = string.IsNullOrWhiteSpace(dto.Especialidade) ? "Serviços Gerais" : dto.Especialidade.Trim(),
                Descricao = string.IsNullOrWhiteSpace(dto.DescricaoProfissional) ? "Profissional cadastrado na plataforma." : dto.DescricaoProfissional.Trim(),
                RegiaoAtendimento = string.IsNullOrWhiteSpace(dto.RegiaoAtendimento) ? (dto.Endereco ?? "A combinar") : dto.RegiaoAtendimento.Trim(),
                TelefoneContato = usuario.Telefone
            };
            _db.Prestadores.Add(prestador);
            await _db.SaveChangesAsync();
            usuario.Prestador = prestador;
        }

        return ServiceResult<AuthResponseDto>.Created(GerarRespostaAuth(usuario));
    }

    public async Task<ServiceResult<AuthResponseDto>> LoginAsync(LoginDto dto)
    {
        var emailNormalizado = dto.Email.Trim().ToLowerInvariant();
        var usuario = await _db.Usuarios
            .Include(u => u.Prestador)
            .FirstOrDefaultAsync(u => u.Email == emailNormalizado);

        if (usuario is null || !usuario.Ativo || !BCrypt.Net.BCrypt.Verify(dto.Senha, usuario.SenhaHash))
            return ServiceResult<AuthResponseDto>.Unauthorized("E-mail ou senha inválidos.");

        return ServiceResult<AuthResponseDto>.Ok(GerarRespostaAuth(usuario));
    }

    private AuthResponseDto GerarRespostaAuth(Usuario usuario)
    {
        var jwtKey = _config["Jwt:Key"] ?? throw new InvalidOperationException("Jwt:Key não configurada.");
        var issuer = _config["Jwt:Issuer"] ?? "ProjetoFinalAPI";
        var audience = _config["Jwt:Audience"] ?? "ProjetoFinalClient";
        var expirationMinutes = int.TryParse(_config["Jwt:ExpirationMinutes"], out var mins) ? mins : 480;

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, usuario.Id.ToString()),
            new(ClaimTypes.Name, usuario.Nome),
            new(ClaimTypes.Email, usuario.Email),
            new(ClaimTypes.Role, usuario.TipoUsuario.ToString())
        };

        if (usuario.Prestador is not null)
            claims.Add(new("PrestadorId", usuario.Prestador.Id.ToString()));

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expiraEm = DateTime.UtcNow.AddMinutes(expirationMinutes);

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: expiraEm,
            signingCredentials: creds
        );

        var tokenString = new JwtSecurityTokenHandler().WriteToken(token);
        var usuarioDto = _mapper.Map<UsuarioDto>(usuario);
        return new AuthResponseDto(tokenString, expiraEm, usuarioDto);
    }
}
