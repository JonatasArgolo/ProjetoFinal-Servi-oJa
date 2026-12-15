using AutoMapper;
using Microsoft.EntityFrameworkCore;
using projetoFinal.Data;
using projetoFinal.DTOs;
using projetoFinal.Models;

namespace projetoFinal.Services;

/// <summary>
/// Gerenciamento do catálogo público de categorias, serviços e perguntas dinâmicas (RF02 / RF05 / RF11).
/// </summary>
public class CatalogoService
{
    private readonly AppDbContext _db;
    private readonly IMapper _mapper;

    public CatalogoService(AppDbContext db, IMapper mapper)
    {
        _db = db;
        _mapper = mapper;
    }

    public async Task<List<CategoriaDto>> ListarCategoriasAsync()
    {
        var categorias = await _db.Categorias
            .AsNoTracking()
            .Include(c => c.Servicos)
            .OrderBy(c => c.Nome)
            .ToListAsync();

        return _mapper.Map<List<CategoriaDto>>(categorias);
    }

    public async Task<ServiceResult<CategoriaDto>> CriarCategoriaAsync(CriarCategoriaDto dto)
    {
        var categoria = new Categoria
        {
            Nome = dto.Nome.Trim(),
            Descricao = dto.Descricao?.Trim() ?? string.Empty,
            Icone = dto.Icone?.Trim()
        };

        _db.Categorias.Add(categoria);
        await _db.SaveChangesAsync();
        return ServiceResult<CategoriaDto>.Created(_mapper.Map<CategoriaDto>(categoria));
    }

    public async Task<ServiceResult<CategoriaDto>> AtualizarCategoriaAsync(int id, CriarCategoriaDto dto)
    {
        var categoria = await _db.Categorias.Include(c => c.Servicos).FirstOrDefaultAsync(c => c.Id == id);
        if (categoria is null)
            return ServiceResult<CategoriaDto>.NotFound("Categoria não encontrada.");

        categoria.Nome = dto.Nome.Trim();
        categoria.Descricao = dto.Descricao?.Trim() ?? string.Empty;
        categoria.Icone = dto.Icone?.Trim();
        await _db.SaveChangesAsync();

        return ServiceResult<CategoriaDto>.Ok(_mapper.Map<CategoriaDto>(categoria));
    }

    public async Task<List<ServicoDto>> ListarServicosAsync(string? busca, int? categoriaId, bool incluirInativos = false)
    {
        var query = _db.Servicos
            .AsNoTracking()
            .Include(s => s.Categoria)
            .AsQueryable();

        if (!incluirInativos)
            query = query.Where(s => s.Ativo);

        if (categoriaId.HasValue)
            query = query.Where(s => s.CategoriaId == categoriaId.Value);

        if (!string.IsNullOrWhiteSpace(busca))
        {
            var termo = busca.Trim().ToLower();
            query = query.Where(s =>
                s.Nome.ToLower().Contains(termo) ||
                s.Descricao.ToLower().Contains(termo) ||
                s.Categoria.Nome.ToLower().Contains(termo));
        }

        var servicos = await query.OrderBy(s => s.Nome).ToListAsync();
        return _mapper.Map<List<ServicoDto>>(servicos);
    }

    public async Task<ServiceResult<ServicoDto>> ObterServicoPorIdAsync(int id)
    {
        var servico = await _db.Servicos
            .AsNoTracking()
            .Include(s => s.Categoria)
            .FirstOrDefaultAsync(s => s.Id == id);

        return servico is null
            ? ServiceResult<ServicoDto>.NotFound("Serviço não encontrado.")
            : ServiceResult<ServicoDto>.Ok(_mapper.Map<ServicoDto>(servico));
    }

    public async Task<ServiceResult<ServicoDto>> CriarServicoAsync(CriarServicoDto dto)
    {
        var categoria = await _db.Categorias.FindAsync(dto.CategoriaId);
        if (categoria is null)
            return ServiceResult<ServicoDto>.BadRequest("Categoria informada não existe.");

        var servico = new Servico
        {
            CategoriaId = dto.CategoriaId,
            Nome = dto.Nome.Trim(),
            Descricao = dto.Descricao.Trim(),
            PrecoBase = dto.PrecoBase,
            Ativo = dto.Ativo
        };

        _db.Servicos.Add(servico);
        await _db.SaveChangesAsync();
        servico.Categoria = categoria;

        return ServiceResult<ServicoDto>.Created(_mapper.Map<ServicoDto>(servico));
    }

    public async Task<ServiceResult<ServicoDto>> AtualizarServicoAsync(int id, CriarServicoDto dto)
    {
        var servico = await _db.Servicos.Include(s => s.Categoria).FirstOrDefaultAsync(s => s.Id == id);
        if (servico is null)
            return ServiceResult<ServicoDto>.NotFound("Serviço não encontrado.");

        var categoria = await _db.Categorias.FindAsync(dto.CategoriaId);
        if (categoria is null)
            return ServiceResult<ServicoDto>.BadRequest("Categoria informada não existe.");

        servico.CategoriaId = dto.CategoriaId;
        servico.Nome = dto.Nome.Trim();
        servico.Descricao = dto.Descricao.Trim();
        servico.PrecoBase = dto.PrecoBase;
        servico.Ativo = dto.Ativo;

        await _db.SaveChangesAsync();
        servico.Categoria = categoria;

        return ServiceResult<ServicoDto>.Ok(_mapper.Map<ServicoDto>(servico));
    }

    public async Task<List<PerguntaDto>> ListarPerguntasPorCategoriaAsync(int categoriaId)
    {
        var perguntas = await _db.Perguntas
            .AsNoTracking()
            .Where(p => p.CategoriaId == categoriaId)
            .OrderBy(p => p.Ordem)
            .ToListAsync();

        return _mapper.Map<List<PerguntaDto>>(perguntas);
    }

    public async Task<ServiceResult<PerguntaDto>> CriarPerguntaAsync(CriarPerguntaDto dto)
    {
        if (!await _db.Categorias.AnyAsync(c => c.Id == dto.CategoriaId))
            return ServiceResult<PerguntaDto>.BadRequest("Categoria informada não existe.");

        var pergunta = new Pergunta
        {
            CategoriaId = dto.CategoriaId,
            Texto = dto.Texto.Trim(),
            TipoResposta = dto.TipoResposta,
            Opcoes = dto.Opcoes?.Trim(),
            Obrigatoria = dto.Obrigatoria,
            Ordem = dto.Ordem
        };

        _db.Perguntas.Add(pergunta);
        await _db.SaveChangesAsync();
        return ServiceResult<PerguntaDto>.Created(_mapper.Map<PerguntaDto>(pergunta));
    }
}
