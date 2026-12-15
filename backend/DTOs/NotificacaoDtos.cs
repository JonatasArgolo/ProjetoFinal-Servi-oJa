namespace projetoFinal.DTOs;

public record NotificacaoDto(
    int Id,
    int? SolicitacaoId,
    string Titulo,
    string Mensagem,
    DateTime DataCriacao,
    bool Lida
);
