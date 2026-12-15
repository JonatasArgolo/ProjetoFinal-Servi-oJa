namespace projetoFinal.Services;

/// <summary>
/// Resultado padronizado da camada de serviço para separar regras de negócio dos Controllers (RNF05).
/// </summary>
public record ServiceResult<T>(bool Sucesso, int StatusCode, string? Erro = null, T? Dados = default)
{
    public static ServiceResult<T> Ok(T dados) => new(true, 200, null, dados);
    public static ServiceResult<T> Created(T dados) => new(true, 201, null, dados);
    public static ServiceResult<T> BadRequest(string erro) => new(false, 400, erro);
    public static ServiceResult<T> Unauthorized(string erro) => new(false, 401, erro);
    public static ServiceResult<T> Forbidden(string erro) => new(false, 403, erro);
    public static ServiceResult<T> NotFound(string erro) => new(false, 404, erro);
    public static ServiceResult<T> Conflict(string erro) => new(false, 409, erro);
}
