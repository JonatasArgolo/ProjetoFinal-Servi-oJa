using Microsoft.EntityFrameworkCore;
using projetoFinal.Models;

namespace projetoFinal.Data;

/// <summary>
/// Contexto principal do Entity Framework Core para a plataforma de prestação de serviços.
/// </summary>
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Usuario> Usuarios => Set<Usuario>();
    public DbSet<Prestador> Prestadores => Set<Prestador>();
    public DbSet<Categoria> Categorias => Set<Categoria>();
    public DbSet<Servico> Servicos => Set<Servico>();
    public DbSet<Pergunta> Perguntas => Set<Pergunta>();
    public DbSet<Solicitacao> Solicitacoes => Set<Solicitacao>();
    public DbSet<HistoricoStatusSolicitacao> HistoricosStatus => Set<HistoricoStatusSolicitacao>();
    public DbSet<Resposta> Respostas => Set<Resposta>();
    public DbSet<Anexo> Anexos => Set<Anexo>();
    public DbSet<Orcamento> Orcamentos => Set<Orcamento>();
    public DbSet<Notificacao> Notificacoes => Set<Notificacao>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Usuario>(entity =>
        {
            entity.HasIndex(u => u.Email).IsUnique();
            entity.Property(u => u.TipoUsuario).HasConversion<int>();
        });

        modelBuilder.Entity<Prestador>(entity =>
        {
            entity.HasOne(p => p.Usuario)
                .WithOne(u => u.Prestador)
                .HasForeignKey<Prestador>(p => p.UsuarioId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Servico>(entity =>
        {
            entity.HasOne(s => s.Categoria)
                .WithMany(c => c.Servicos)
                .HasForeignKey(s => s.CategoriaId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Pergunta>(entity =>
        {
            entity.HasOne(p => p.Categoria)
                .WithMany(c => c.Perguntas)
                .HasForeignKey(p => p.CategoriaId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Solicitacao>(entity =>
        {
            entity.HasIndex(s => s.Status);
            entity.HasIndex(s => s.ClienteId);

            entity.HasOne(s => s.Cliente)
                .WithMany(u => u.Solicitacoes)
                .HasForeignKey(s => s.ClienteId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(s => s.Servico)
                .WithMany(sv => sv.Solicitacoes)
                .HasForeignKey(s => s.ServicoId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(s => s.Prestador)
                .WithMany(p => p.SolicitacoesAtribuidas)
                .HasForeignKey(s => s.PrestadorId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<HistoricoStatusSolicitacao>(entity =>
        {
            entity.HasOne(h => h.Solicitacao)
                .WithMany(s => s.HistoricoStatus)
                .HasForeignKey(h => h.SolicitacaoId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(h => h.AlteradoPorUsuario)
                .WithMany()
                .HasForeignKey(h => h.AlteradoPorUsuarioId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<Resposta>(entity =>
        {
            entity.HasOne(r => r.Solicitacao)
                .WithMany(s => s.Respostas)
                .HasForeignKey(r => r.SolicitacaoId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(r => r.Pergunta)
                .WithMany(p => p.Respostas)
                .HasForeignKey(r => r.PerguntaId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Anexo>(entity =>
        {
            entity.HasOne(a => a.Solicitacao)
                .WithMany(s => s.Anexos)
                .HasForeignKey(a => a.SolicitacaoId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Orcamento>(entity =>
        {
            entity.HasOne(o => o.Solicitacao)
                .WithMany(s => s.Orcamentos)
                .HasForeignKey(o => o.SolicitacaoId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(o => o.Prestador)
                .WithMany(p => p.Orcamentos)
                .HasForeignKey(o => o.PrestadorId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Notificacao>(entity =>
        {
            entity.HasIndex(n => new { n.UsuarioId, n.Lida });

            entity.HasOne(n => n.Usuario)
                .WithMany(u => u.Notificacoes)
                .HasForeignKey(n => n.UsuarioId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
