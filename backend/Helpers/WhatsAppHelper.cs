using System.Text;
using projetoFinal.Models;

namespace projetoFinal.Helpers;

/// <summary>
/// Utilitário para geração de links do WhatsApp com mensagem pré-preenchida (RF07).
/// </summary>
public static class WhatsAppHelper
{
    public static string GerarLink(Solicitacao solicitacao, string telefoneDestinoPadrao)
    {
        var telefone = solicitacao.Prestador?.TelefoneContato
            ?? solicitacao.Prestador?.Usuario?.Telefone
            ?? telefoneDestinoPadrao;

        var somenteDigitos = new string(telefone.Where(char.IsDigit).ToArray());
        if (string.IsNullOrWhiteSpace(somenteDigitos))
            somenteDigitos = "5511999990000";

        var sb = new StringBuilder();
        sb.AppendLine($"Olá! Nova solicitação #{solicitacao.Id} via Plataforma de Serviços:");
        sb.AppendLine($"• Cliente: {solicitacao.Cliente?.Nome} ({solicitacao.Cliente?.Telefone})");
        sb.AppendLine($"• Serviço: {solicitacao.Servico?.Nome}");
        sb.AppendLine($"• Urgência: {solicitacao.Urgencia.ToDisplayName()}");
        sb.AppendLine($"• Endereço: {solicitacao.Endereco}");
        sb.AppendLine($"• Problema: {solicitacao.Descricao}");
        if (!string.IsNullOrWhiteSpace(solicitacao.DisponibilidadeHorarios))
            sb.AppendLine($"• Disponibilidade: {solicitacao.DisponibilidadeHorarios}");
        if (!string.IsNullOrWhiteSpace(solicitacao.InformacoesAdicionais))
            sb.AppendLine($"• Info adicionais: {solicitacao.InformacoesAdicionais}");

        var textoCodificado = Uri.EscapeDataString(sb.ToString());
        return $"https://wa.me/{somenteDigitos}?text={textoCodificado}";
    }
}
