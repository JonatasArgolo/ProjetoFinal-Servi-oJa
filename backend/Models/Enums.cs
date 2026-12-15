namespace projetoFinal.Models;

/// <summary>
/// Perfis de acesso dos usuários na plataforma (RN07).
/// </summary>
public enum TipoUsuario
{
    Cliente = 1,
    Prestador = 2,
    Admin = 3
}

/// <summary>
/// Níveis de urgência de uma solicitação de serviço (RF05 / RF19).
/// </summary>
public enum UrgenciaSolicitacao
{
    Baixa = 1,
    Media = 2,
    Alta = 3,
    Emergencia = 4
}

/// <summary>
/// Ciclo de vida de uma solicitação de serviço (RF10).
/// </summary>
public enum StatusSolicitacao
{
    SolicitacaoEnviada = 1,
    EmAnalise = 2,
    OrcamentoDisponivel = 3,
    AguardandoConfirmacaoCliente = 4,
    ServicoConfirmado = 5,
    ServicoEmAndamento = 6,
    ServicoConcluido = 7,
    SolicitacaoCancelada = 8,
    SolicitacaoRecusada = 9
}

/// <summary>
/// Estados possíveis de um orçamento enviado ao cliente (RF09).
/// </summary>
public enum StatusOrcamento
{
    Pendente = 1,
    Aceito = 2,
    Recusado = 3,
    Expirado = 4
}

/// <summary>
/// Tipos de campo suportados nas perguntas dinâmicas do questionário (RF05).
/// </summary>
public enum TipoRespostaPergunta
{
    Texto = 1,
    Numero = 2,
    SimNao = 3,
    MultiplaEscolha = 4
}
