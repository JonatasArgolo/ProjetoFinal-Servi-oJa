using AutoMapper;
using projetoFinal.DTOs;
using projetoFinal.Helpers;
using projetoFinal.Models;

namespace projetoFinal.Mappings;

/// <summary>
/// Perfis de mapeamento entre entidades de domínio e DTOs (RNF05).
/// </summary>
public class MappingProfile : Profile
{
    public MappingProfile()
    {
        CreateMap<Usuario, UsuarioDto>()
            .ForCtorParam("TipoUsuarioNome", opt => opt.MapFrom(src => src.TipoUsuario.ToDisplayName()))
            .ForCtorParam("PrestadorId", opt => opt.MapFrom(src => src.Prestador != null ? (int?)src.Prestador.Id : null));

        CreateMap<Categoria, CategoriaDto>()
            .ForCtorParam("TotalServicos", opt => opt.MapFrom(src => src.Servicos.Count(s => s.Ativo)));

        CreateMap<Servico, ServicoDto>()
            .ForCtorParam("CategoriaNome", opt => opt.MapFrom(src => src.Categoria != null ? src.Categoria.Nome : string.Empty));

        CreateMap<Pergunta, PerguntaDto>()
            .ForCtorParam("Opcoes", opt => opt.MapFrom(src =>
                string.IsNullOrWhiteSpace(src.Opcoes)
                    ? new List<string>()
                    : src.Opcoes.Split('|', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList()));

        CreateMap<Prestador, PrestadorDto>()
            .ForCtorParam("Nome", opt => opt.MapFrom(src => src.Usuario.Nome))
            .ForCtorParam("Email", opt => opt.MapFrom(src => src.Usuario.Email))
            .ForCtorParam("TelefoneContato", opt => opt.MapFrom(src => src.TelefoneContato ?? src.Usuario.Telefone));

        CreateMap<Resposta, RespostaDto>()
            .ForCtorParam("PerguntaTexto", opt => opt.MapFrom(src => src.Pergunta != null ? src.Pergunta.Texto : string.Empty));

        CreateMap<Anexo, AnexoDto>();

        CreateMap<HistoricoStatusSolicitacao, HistoricoStatusDto>()
            .ForCtorParam("StatusNovoNome", opt => opt.MapFrom(src => src.StatusNovo.ToDisplayName()))
            .ForCtorParam("AlteradoPorNome", opt => opt.MapFrom(src => src.AlteradoPorUsuario != null ? src.AlteradoPorUsuario.Nome : "Sistema"));

        CreateMap<Orcamento, OrcamentoDto>()
            .ForCtorParam("PrestadorNome", opt => opt.MapFrom(src => src.Prestador != null && src.Prestador.Usuario != null ? src.Prestador.Usuario.Nome : string.Empty))
            .ForCtorParam("StatusNome", opt => opt.MapFrom(src => src.Status.ToDisplayName()));

        CreateMap<Notificacao, NotificacaoDto>();
    }
}
