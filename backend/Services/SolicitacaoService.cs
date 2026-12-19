using AutoMapper;
using Microsoft.EntityFrameworkCore;
using projetoFinal.Data;
using projetoFinal.DTOs;
using projetoFinal.Helpers;
using projetoFinal.Models;

namespace projetoFinal.Services;

/// <summary>
/// Regras de negócio de solicitações, questionário, anexos, histórico de status e notificações (RF05-RF13 / RN01-RN08).
/// </summary>
public class SolicitacaoService
{
    private readonly AppDbContext _db;
    private readonly IMapper _mapper;
    private readonly IConfiguration _config;
    private readonly IWebHostEnvironment _env;

    public SolicitacaoService(AppDbContext db, IMapper mapper, IConfiguration config, IWebHostEnvironment env)
    {
        _db = db;
        _mapper = mapper;
        _config = config;
        _env = env;
    }

    public async Task<ServiceResult<SolicitacaoDto>> CriarAsync(int clienteId, CriarSolicitacaoDto dto)
    {
        var cliente = await _db.Usuarios.FindAsync(clienteId);
        if (cliente is null)
            return ServiceResult<SolicitacaoDto>.Unauthorized("Usuário não encontrado.");

        var servico = await _db.Servicos
            .Include(s => s.Categoria)
            .FirstOrDefaultAsync(s => s.Id == dto.ServicoId && s.Ativo);

        if (servico is null)
            return ServiceResult<SolicitacaoDto>.BadRequest("Serviço selecionado é inválido ou está inativo.");

        var perguntasObrigatorias = await _db.Perguntas
            .Where(p => p.CategoriaId == servico.CategoriaId && p.Obrigatoria)
            .ToListAsync();

        var respostasInformadas = dto.Respostas ?? [];
        foreach (var obrigatoria in perguntasObrigatorias)
        {
            var respondida = respostasInformadas.Any(r => r.PerguntaId == obrigatoria.Id && !string.IsNullOrWhiteSpace(r.Valor));
            if (!respondida)
                return ServiceResult<SolicitacaoDto>.BadRequest($"A pergunta obrigatória '{obrigatoria.Texto}' não foi respondida.");
        }

        var solicitacao = new Solicitacao
        {
            ClienteId = clienteId,
            ServicoId = dto.ServicoId,
            Descricao = dto.Descricao.Trim(),
            Endereco = dto.Endereco.Trim(),
            Urgencia = dto.Urgencia,
            DisponibilidadeHorarios = dto.DisponibilidadeHorarios?.Trim(),
            InformacoesAdicionais = dto.InformacoesAdicionais?.Trim(),
            DataCriacao = DateTime.UtcNow,
            Status = StatusSolicitacao.SolicitacaoEnviada
        };

        foreach (var resp in respostasInformadas.Where(r => !string.IsNullOrWhiteSpace(r.Valor)))
        {
            solicitacao.Respostas.Add(new Resposta
            {
                PerguntaId = resp.PerguntaId,
                Valor = resp.Valor.Trim()
            });
        }

        solicitacao.HistoricoStatus.Add(new HistoricoStatusSolicitacao
        {
            StatusAnterior = null,
            StatusNovo = StatusSolicitacao.SolicitacaoEnviada,
            Observacao = "Solicitação registrada pelo cliente via questionário.",
            AlteradoPorUsuarioId = clienteId,
            DataAlteracao = DateTime.UtcNow
        });

        _db.Solicitacoes.Add(solicitacao);
        await _db.SaveChangesAsync();

        _db.Notificacoes.Add(new Notificacao
        {
            UsuarioId = clienteId,
            SolicitacaoId = solicitacao.Id,
            Titulo = "Solicitação recebida",
            Mensagem = $"Sua solicitação #{solicitacao.Id} ({servico.Nome}) foi registrada e aguarda análise.",
            DataCriacao = DateTime.UtcNow
        });
        await _db.SaveChangesAsync();

        return await ObterPorIdAsync(solicitacao.Id, clienteId, TipoUsuario.Cliente, created: true);
    }

    public async Task<List<SolicitacaoDto>> ListarAsync(int usuarioId, TipoUsuario tipoUsuario, StatusSolicitacao? status = null)
    {
        var query = QueryCompleta();

        if (tipoUsuario == TipoUsuario.Cliente)
        {
            query = query.Where(s => s.ClienteId == usuarioId);
        }
        else if (tipoUsuario == TipoUsuario.Prestador)
        {
            var prestadorId = await _db.Prestadores
                .Where(p => p.UsuarioId == usuarioId)
                .Select(p => (int?)p.Id)
                .FirstOrDefaultAsync();

            query = query.Where(s =>
                s.PrestadorId == null ||
                (prestadorId.HasValue && s.PrestadorId == prestadorId.Value) ||
                s.ClienteId == usuarioId);
        }

        if (status.HasValue)
            query = query.Where(s => s.Status == status.Value);

        var lista = await query
            .OrderByDescending(s => s.DataCriacao)
            .ToListAsync();

        return lista.Select(MapearSolicitacao).ToList();
    }

    public async Task<ServiceResult<SolicitacaoDto>> ObterPorIdAsync(int id, int usuarioId, TipoUsuario tipoUsuario, bool created = false)
    {
        var solicitacao = await QueryCompleta().FirstOrDefaultAsync(s => s.Id == id);
        if (solicitacao is null)
            return ServiceResult<SolicitacaoDto>.NotFound("Solicitação não encontrada.");

        if (!UsuarioTemAcesso(solicitacao, usuarioId, tipoUsuario))
            return ServiceResult<SolicitacaoDto>.Forbidden("Você não tem permissão para visualizar esta solicitação.");

        var dto = MapearSolicitacao(solicitacao);
        return created ? ServiceResult<SolicitacaoDto>.Created(dto) : ServiceResult<SolicitacaoDto>.Ok(dto);
    }

    public async Task<ServiceResult<SolicitacaoDto>> AtualizarStatusAsync(int id, int usuarioId, TipoUsuario tipoUsuario, AtualizarStatusSolicitacaoDto dto)
    {
        var solicitacao = await _db.Solicitacoes.FirstOrDefaultAsync(s => s.Id == id);
        if (solicitacao is null)
            return ServiceResult<SolicitacaoDto>.NotFound("Solicitação não encontrada.");

        if (tipoUsuario == TipoUsuario.Cliente)
        {
            if (solicitacao.ClienteId != usuarioId)
                return ServiceResult<SolicitacaoDto>.Forbidden("Acesso negado.");

            if (dto.Status != StatusSolicitacao.SolicitacaoCancelada)
                return ServiceResult<SolicitacaoDto>.Forbidden("Clientes só podem cancelar suas próprias solicitações.");
        }
        else if (tipoUsuario == TipoUsuario.Prestador)
        {
            var prestadorId = await _db.Prestadores.Where(p => p.UsuarioId == usuarioId).Select(p => (int?)p.Id).FirstOrDefaultAsync();
            if (!prestadorId.HasValue)
                return ServiceResult<SolicitacaoDto>.Forbidden("Perfil de prestador não encontrado.");

            if (solicitacao.PrestadorId.HasValue && solicitacao.PrestadorId != prestadorId.Value)
                return ServiceResult<SolicitacaoDto>.Forbidden("Você só pode atualizar solicitações disponíveis ou atribuídas a você.");

            // Se a solicitação ainda não tinha prestador, assume automaticamente ao atualizar o status.
            solicitacao.PrestadorId ??= prestadorId.Value;
        }

        Prestador? prestadorAtribuido = null;
        var prestadorAnteriorId = solicitacao.PrestadorId;

        if (dto.PrestadorId.HasValue && tipoUsuario == TipoUsuario.Admin)
        {
            prestadorAtribuido = await _db.Prestadores.FirstOrDefaultAsync(p => p.Id == dto.PrestadorId.Value);
            if (prestadorAtribuido is null)
                return ServiceResult<SolicitacaoDto>.BadRequest("Prestador informado não encontrado.");

            solicitacao.PrestadorId = prestadorAtribuido.Id;
        }

        var statusAnterior = solicitacao.Status;
        solicitacao.Status = dto.Status;

        _db.HistoricosStatus.Add(new HistoricoStatusSolicitacao
        {
            SolicitacaoId = solicitacao.Id,
            StatusAnterior = statusAnterior,
            StatusNovo = dto.Status,
            Observacao = dto.Observacao?.Trim(),
            AlteradoPorUsuarioId = usuarioId,
            DataAlteracao = DateTime.UtcNow
        });

        _db.Notificacoes.Add(new Notificacao
        {
            UsuarioId = solicitacao.ClienteId,
            SolicitacaoId = solicitacao.Id,
            Titulo = $"Atualização na solicitação #{solicitacao.Id}",
            Mensagem = $"Status atualizado para: {dto.Status.ToDisplayName()}.",
            DataCriacao = DateTime.UtcNow
        });

        if (prestadorAtribuido is not null && prestadorAtribuido.Id != prestadorAnteriorId)
        {
            _db.Notificacoes.Add(new Notificacao
            {
                UsuarioId = prestadorAtribuido.UsuarioId,
                SolicitacaoId = solicitacao.Id,
                Titulo = $"Nova solicitação atribuída (#{solicitacao.Id})",
                Mensagem = "Uma solicitação de serviço foi atribuída a você no Painel Gestão.",
                DataCriacao = DateTime.UtcNow
            });
        }

        await _db.SaveChangesAsync();

        var atualizada = await QueryCompleta().FirstAsync(s => s.Id == id);
        return ServiceResult<SolicitacaoDto>.Ok(MapearSolicitacao(atualizada));
    }

    public async Task<ServiceResult<AnexoDto>> AdicionarAnexoAsync(int solicitacaoId, int usuarioId, TipoUsuario tipoUsuario, IFormFile arquivo)
    {
        if (arquivo.Length == 0)
            return ServiceResult<AnexoDto>.BadRequest("Arquivo vazio.");

        if (arquivo.Length > 10 * 1024 * 1024)
            return ServiceResult<AnexoDto>.BadRequest("O arquivo deve ter no máximo 10 MB.");

        var extensoesPermitidas = new[] { ".jpg", ".jpeg", ".png", ".webp", ".gif", ".mp4" };
        var ext = Path.GetExtension(arquivo.FileName).ToLowerInvariant();
        if (!extensoesPermitidas.Contains(ext))
            return ServiceResult<AnexoDto>.BadRequest("Formato de arquivo não suportado. Envie imagens ou vídeos MP4.");

        var solicitacao = await _db.Solicitacoes.FindAsync(solicitacaoId);
        if (solicitacao is null)
            return ServiceResult<AnexoDto>.NotFound("Solicitação não encontrada.");

        if (tipoUsuario != TipoUsuario.Admin && solicitacao.ClienteId != usuarioId)
            return ServiceResult<AnexoDto>.Forbidden("Apenas o cliente responsável ou administrador pode enviar anexos.");

        var webRoot = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
        var pastaUploads = Path.Combine(webRoot, "uploads", solicitacaoId.ToString());
        Directory.CreateDirectory(pastaUploads);

        var nomeSeguro = $"{Guid.NewGuid():N}{ext}";
        var caminhoCompleto = Path.Combine(pastaUploads, nomeSeguro);

        await using (var stream = new FileStream(caminhoCompleto, FileMode.Create))
        {
            await arquivo.CopyToAsync(stream);
        }

        var caminhoPublico = $"/uploads/{solicitacaoId}/{nomeSeguro}";
        var anexo = new Anexo
        {
            SolicitacaoId = solicitacaoId,
            NomeArquivo = Path.GetFileName(arquivo.FileName),
            CaminhoArquivo = caminhoPublico,
            TipoArquivo = arquivo.ContentType,
            DataUpload = DateTime.UtcNow
        };

        _db.Anexos.Add(anexo);
        await _db.SaveChangesAsync();

        return ServiceResult<AnexoDto>.Created(_mapper.Map<AnexoDto>(anexo));
    }

    private IQueryable<Solicitacao> QueryCompleta() =>
        _db.Solicitacoes
            .AsNoTracking()
            .Include(s => s.Cliente)
            .Include(s => s.Servico).ThenInclude(sv => sv.Categoria)
            .Include(s => s.Prestador).ThenInclude(p => p!.Usuario)
            .Include(s => s.Respostas).ThenInclude(r => r.Pergunta)
            .Include(s => s.Anexos)
            .Include(s => s.Orcamentos).ThenInclude(o => o.Prestador).ThenInclude(p => p.Usuario)
            .Include(s => s.HistoricoStatus).ThenInclude(h => h.AlteradoPorUsuario);

    private bool UsuarioTemAcesso(Solicitacao s, int usuarioId, TipoUsuario tipoUsuario)
    {
        if (tipoUsuario == TipoUsuario.Admin) return true;
        if (s.ClienteId == usuarioId) return true;
        if (tipoUsuario == TipoUsuario.Prestador && (s.PrestadorId == null || s.Prestador?.UsuarioId == usuarioId)) return true;
        return false;
    }

    private SolicitacaoDto MapearSolicitacao(Solicitacao s)
    {
        var whatsappPadrao = _config["WhatsApp:NumeroAtendimento"] ?? "5511999990000";
        return new SolicitacaoDto(
            Id: s.Id,
            ClienteId: s.ClienteId,
            ClienteNome: s.Cliente.Nome,
            ClienteTelefone: s.Cliente.Telefone,
            ServicoId: s.ServicoId,
            ServicoNome: s.Servico.Nome,
            CategoriaId: s.Servico.CategoriaId,
            CategoriaNome: s.Servico.Categoria.Nome,
            PrestadorId: s.PrestadorId,
            PrestadorNome: s.Prestador?.Usuario.Nome,
            PrestadorTelefone: s.Prestador?.TelefoneContato ?? s.Prestador?.Usuario.Telefone,
            Descricao: s.Descricao,
            Endereco: s.Endereco,
            Urgencia: s.Urgencia,
            UrgenciaNome: s.Urgencia.ToDisplayName(),
            DisponibilidadeHorarios: s.DisponibilidadeHorarios,
            InformacoesAdicionais: s.InformacoesAdicionais,
            DataCriacao: s.DataCriacao,
            Status: s.Status,
            StatusNome: s.Status.ToDisplayName(),
            WhatsAppLink: WhatsAppHelper.GerarLink(s, whatsappPadrao),
            Respostas: _mapper.Map<List<RespostaDto>>(s.Respostas),
            Anexos: _mapper.Map<List<AnexoDto>>(s.Anexos),
            Orcamentos: _mapper.Map<List<OrcamentoDto>>(s.Orcamentos.OrderByDescending(o => o.DataEmissao)),
            HistoricoStatus: _mapper.Map<List<HistoricoStatusDto>>(s.HistoricoStatus.OrderByDescending(h => h.DataAlteracao))
        );
    }
}
