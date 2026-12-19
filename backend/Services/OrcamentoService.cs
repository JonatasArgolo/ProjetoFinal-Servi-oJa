using AutoMapper;
using Microsoft.EntityFrameworkCore;
using projetoFinal.Data;
using projetoFinal.DTOs;
using projetoFinal.Helpers;
using projetoFinal.Models;

namespace projetoFinal.Services;

/// <summary>
/// Regras de criação, aceite e recusa de orçamentos (RF09 / RN04 / RN05).
/// </summary>
public class OrcamentoService
{
    private readonly AppDbContext _db;
    private readonly IMapper _mapper;

    public OrcamentoService(AppDbContext db, IMapper mapper)
    {
        _db = db;
        _mapper = mapper;
    }

    public async Task<ServiceResult<OrcamentoDto>> CriarAsync(int usuarioId, TipoUsuario tipoUsuario, CriarOrcamentoDto dto)
    {
        var solicitacao = await _db.Solicitacoes.FindAsync(dto.SolicitacaoId);
        if (solicitacao is null)
            return ServiceResult<OrcamentoDto>.NotFound("Solicitação não encontrada.");

        var prestador = await _db.Prestadores
            .Include(p => p.Usuario)
            .FirstOrDefaultAsync(p => p.Id == dto.PrestadorId);

        if (prestador is null)
            return ServiceResult<OrcamentoDto>.BadRequest("Prestador informado não existe.");

        if (tipoUsuario == TipoUsuario.Prestador && prestador.UsuarioId != usuarioId)
            return ServiceResult<OrcamentoDto>.Forbidden("Prestador só pode emitir orçamento em seu próprio nome.");

        if (tipoUsuario == TipoUsuario.Prestador && solicitacao.PrestadorId.HasValue && solicitacao.PrestadorId != prestador.Id)
            return ServiceResult<OrcamentoDto>.Forbidden("Esta solicitação já está atribuída a outro prestador.");

        var orcamento = new Orcamento
        {
            SolicitacaoId = dto.SolicitacaoId,
            PrestadorId = dto.PrestadorId,
            Valor = dto.Valor,
            DescricaoServico = dto.DescricaoServico.Trim(),
            PrazoEstimado = dto.PrazoEstimado.Trim(),
            DataEmissao = DateTime.UtcNow,
            Validade = DateTime.UtcNow.AddDays(dto.ValidadeDias),
            Status = StatusOrcamento.Pendente
        };

        var statusAnterior = solicitacao.Status;
        solicitacao.PrestadorId ??= dto.PrestadorId;
        solicitacao.Status = StatusSolicitacao.AguardandoConfirmacaoCliente;

        var origemOrcamento = tipoUsuario == TipoUsuario.Admin
            ? $"administrador para execução por {prestador.Usuario.Nome}"
            : $"prestador {prestador.Usuario.Nome}";

        _db.Orcamentos.Add(orcamento);
        _db.HistoricosStatus.Add(new HistoricoStatusSolicitacao
        {
            SolicitacaoId = solicitacao.Id,
            StatusAnterior = statusAnterior,
            StatusNovo = StatusSolicitacao.AguardandoConfirmacaoCliente,
            Observacao = $"Orçamento de R$ {dto.Valor:N2} emitido pelo {origemOrcamento}.",
            AlteradoPorUsuarioId = usuarioId,
            DataAlteracao = DateTime.UtcNow
        });

        _db.Notificacoes.Add(new Notificacao
        {
            UsuarioId = solicitacao.ClienteId,
            SolicitacaoId = solicitacao.Id,
            Titulo = "Orçamento disponível",
            Mensagem = $"Você recebeu um orçamento de R$ {dto.Valor:N2} para a solicitação #{solicitacao.Id}.",
            DataCriacao = DateTime.UtcNow
        });

        await _db.SaveChangesAsync();
        orcamento.Prestador = prestador;

        return ServiceResult<OrcamentoDto>.Created(_mapper.Map<OrcamentoDto>(orcamento));
    }

    public async Task<ServiceResult<OrcamentoDto>> ResponderAsync(int orcamentoId, int usuarioId, TipoUsuario tipoUsuario, ResponderOrcamentoDto dto)
    {
        var orcamento = await _db.Orcamentos
            .Include(o => o.Solicitacao)
            .Include(o => o.Prestador).ThenInclude(p => p.Usuario)
            .FirstOrDefaultAsync(o => o.Id == orcamentoId);

        if (orcamento is null)
            return ServiceResult<OrcamentoDto>.NotFound("Orçamento não encontrado.");

        if (tipoUsuario != TipoUsuario.Admin && orcamento.Solicitacao.ClienteId != usuarioId)
            return ServiceResult<OrcamentoDto>.Forbidden("Apenas o cliente responsável pela solicitação pode responder ao orçamento.");

        if (orcamento.Status != StatusOrcamento.Pendente)
            return ServiceResult<OrcamentoDto>.BadRequest("Este orçamento já foi respondido.");

        var statusAnteriorSolicitacao = orcamento.Solicitacao.Status;

        if (dto.Aceitar)
        {
            orcamento.Status = StatusOrcamento.Aceito;
            orcamento.Solicitacao.PrestadorId = orcamento.PrestadorId;
            orcamento.Solicitacao.Status = StatusSolicitacao.ServicoConfirmado;
        }
        else
        {
            orcamento.Status = StatusOrcamento.Recusado;
            orcamento.Solicitacao.Status = StatusSolicitacao.SolicitacaoRecusada;
        }

        _db.HistoricosStatus.Add(new HistoricoStatusSolicitacao
        {
            SolicitacaoId = orcamento.SolicitacaoId,
            StatusAnterior = statusAnteriorSolicitacao,
            StatusNovo = orcamento.Solicitacao.Status,
            Observacao = string.IsNullOrWhiteSpace(dto.Observacao)
                ? (dto.Aceitar ? "Orçamento aceito pelo cliente." : "Orçamento recusado pelo cliente.")
                : dto.Observacao.Trim(),
            AlteradoPorUsuarioId = usuarioId,
            DataAlteracao = DateTime.UtcNow
        });

        _db.Notificacoes.Add(new Notificacao
        {
            UsuarioId = orcamento.Prestador.UsuarioId,
            SolicitacaoId = orcamento.SolicitacaoId,
            Titulo = dto.Aceitar ? "Orçamento aceito" : "Orçamento recusado",
            Mensagem = $"O cliente {(dto.Aceitar ? "aceitou" : "recusou")} o orçamento da solicitação #{orcamento.SolicitacaoId}.",
            DataCriacao = DateTime.UtcNow
        });

        await _db.SaveChangesAsync();
        return ServiceResult<OrcamentoDto>.Ok(_mapper.Map<OrcamentoDto>(orcamento));
    }

    public async Task<List<OrcamentoDto>> ListarPorSolicitacaoAsync(int solicitacaoId)
    {
        var orcamentos = await _db.Orcamentos
            .AsNoTracking()
            .Include(o => o.Prestador).ThenInclude(p => p.Usuario)
            .Where(o => o.SolicitacaoId == solicitacaoId)
            .OrderByDescending(o => o.DataEmissao)
            .ToListAsync();

        return _mapper.Map<List<OrcamentoDto>>(orcamentos);
    }
}
