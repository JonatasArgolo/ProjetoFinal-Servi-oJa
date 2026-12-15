using projetoFinal.Models;

namespace projetoFinal.Helpers;

/// <summary>
/// Conversões amigáveis dos enums de domínio para exibição na API e Frontend.
/// </summary>
public static class EnumExtensions
{
    public static string ToDisplayName(this StatusSolicitacao status) => status switch
    {
        StatusSolicitacao.SolicitacaoEnviada => "Solicitação enviada",
        StatusSolicitacao.EmAnalise => "Em análise",
        StatusSolicitacao.OrcamentoDisponivel => "Orçamento disponível",
        StatusSolicitacao.AguardandoConfirmacaoCliente => "Aguardando confirmação do cliente",
        StatusSolicitacao.ServicoConfirmado => "Serviço confirmado",
        StatusSolicitacao.ServicoEmAndamento => "Serviço em andamento",
        StatusSolicitacao.ServicoConcluido => "Serviço concluído",
        StatusSolicitacao.SolicitacaoCancelada => "Solicitação cancelada",
        StatusSolicitacao.SolicitacaoRecusada => "Solicitação recusada",
        _ => status.ToString()
    };

    public static string ToDisplayName(this UrgenciaSolicitacao urgencia) => urgencia switch
    {
        UrgenciaSolicitacao.Baixa => "Baixa",
        UrgenciaSolicitacao.Media => "Média",
        UrgenciaSolicitacao.Alta => "Alta",
        UrgenciaSolicitacao.Emergencia => "Emergência",
        _ => urgencia.ToString()
    };

    public static string ToDisplayName(this StatusOrcamento status) => status switch
    {
        StatusOrcamento.Pendente => "Pendente",
        StatusOrcamento.Aceito => "Aceito",
        StatusOrcamento.Recusado => "Recusado",
        StatusOrcamento.Expirado => "Expirado",
        _ => status.ToString()
    };

    public static string ToDisplayName(this TipoUsuario tipo) => tipo switch
    {
        TipoUsuario.Cliente => "Cliente",
        TipoUsuario.Prestador => "Prestador",
        TipoUsuario.Admin => "Administrador",
        _ => tipo.ToString()
    };
}
