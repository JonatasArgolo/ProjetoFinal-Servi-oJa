using Microsoft.EntityFrameworkCore;
using projetoFinal.Models;

namespace projetoFinal.Data;

/// <summary>
/// Popula o banco de dados com dados iniciais essenciais para demonstração do MVP.
/// </summary>
public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        if (await db.Categorias.AnyAsync())
            return;

        // 1. Usuários iniciais (Admin, Prestador, Cliente demo)
        var admin = new Usuario
        {
            Nome = "Administrador Plataforma",
            Email = "admin@servicos.com",
            SenhaHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
            Telefone = "5511999990000",
            Endereco = "Av. Paulista, 1000 - São Paulo/SP",
            TipoUsuario = TipoUsuario.Admin
        };

        var usuarioPrestador1 = new Usuario
        {
            Nome = "Carlos Mendes",
            Email = "carlos@prestador.com",
            SenhaHash = BCrypt.Net.BCrypt.HashPassword("Prestador@123"),
            Telefone = "5511988881111",
            Endereco = "Zona Sul - São Paulo/SP",
            TipoUsuario = TipoUsuario.Prestador
        };

        var usuarioPrestador2 = new Usuario
        {
            Nome = "Ana Paula Souza",
            Email = "ana@prestador.com",
            SenhaHash = BCrypt.Net.BCrypt.HashPassword("Prestador@123"),
            Telefone = "5511977772222",
            Endereco = "Zona Oeste - São Paulo/SP",
            TipoUsuario = TipoUsuario.Prestador
        };

        var clienteDemo = new Usuario
        {
            Nome = "João Cliente",
            Email = "cliente@teste.com",
            SenhaHash = BCrypt.Net.BCrypt.HashPassword("Cliente@123"),
            Telefone = "5511966663333",
            Endereco = "Rua das Flores, 250 - São Paulo/SP",
            TipoUsuario = TipoUsuario.Cliente
        };

        db.Usuarios.AddRange(admin, usuarioPrestador1, usuarioPrestador2, clienteDemo);
        await db.SaveChangesAsync();

        var prestador1 = new Prestador
        {
            UsuarioId = usuarioPrestador1.Id,
            Descricao = "Eletricista e técnico residencial com mais de 10 anos de experiência em instalações e reparos.",
            Especialidade = "Elétrica e Automação Residencial",
            RegiaoAtendimento = "São Paulo - Centro e Zona Sul",
            TelefoneContato = "5511988881111"
        };

        var prestador2 = new Prestador
        {
            UsuarioId = usuarioPrestador2.Id,
            Descricao = "Especialista em hidráulica, detecção de vazamentos e manutenção predial preventiva.",
            Especialidade = "Hidráulica e Encanamento",
            RegiaoAtendimento = "São Paulo - Zona Oeste e Norte",
            TelefoneContato = "5511977772222"
        };

        db.Prestadores.AddRange(prestador1, prestador2);

        // 2. Categorias
        var catEletrica = new Categoria
        {
            Nome = "Elétrica",
            Descricao = "Instalações, reparos de disjuntores, tomadas, chuveiros e iluminação.",
            Icone = "bolt"
        };

        var catHidraulica = new Categoria
        {
            Nome = "Hidráulica",
            Descricao = "Conserto de vazamentos, desentupimentos, troca de registros e tubulações.",
            Icone = "water_drop"
        };

        var catClimatizacao = new Categoria
        {
            Nome = "Climatização",
            Descricao = "Instalação, limpeza e manutenção de ar-condicionado split e janela.",
            Icone = "ac_unit"
        };

        var catTecnologia = new Categoria
        {
            Nome = "Suporte Técnico & TI",
            Descricao = "Manutenção de computadores, redes Wi-Fi, formatação e cabeamento.",
            Icone = "computer"
        };

        db.Categorias.AddRange(catEletrica, catHidraulica, catClimatizacao, catTecnologia);
        await db.SaveChangesAsync();

        // 3. Serviços do Catálogo
        db.Servicos.AddRange(
            new Servico
            {
                CategoriaId = catEletrica.Id,
                Nome = "Troca de Chuveiro / Tomada 220V",
                Descricao = "Instalação segura com verificação de fiação, disjuntor e aterramento.",
                PrecoBase = 150.00m
            },
            new Servico
            {
                CategoriaId = catEletrica.Id,
                Nome = "Revisão de Quadro de Disjuntores",
                Descricao = "Diagnóstico completo de quedas de energia, curto-circuitos e balanceamento de fases.",
                PrecoBase = 250.00m
            },
            new Servico
            {
                CategoriaId = catHidraulica.Id,
                Nome = "Caça e Reparo de Vazamentos",
                Descricao = "Identificação de infiltrações em paredes/pisos e substituição de conexões.",
                PrecoBase = 180.00m
            },
            new Servico
            {
                CategoriaId = catHidraulica.Id,
                Nome = "Instalação de Torneira / Sifão / Caixa Acoplada",
                Descricao = "Instalação ou substituição de louças, registros e vedação hidráulica.",
                PrecoBase = 120.00m
            },
            new Servico
            {
                CategoriaId = catClimatizacao.Id,
                Nome = "Higienização Completa de Ar-Condicionado",
                Descricao = "Limpeza química de evaporadora, filtros, bandeja de dreno e verificação de gás.",
                PrecoBase = 200.00m
            },
            new Servico
            {
                CategoriaId = catTecnologia.Id,
                Nome = "Configuração de Rede Wi-Fi e Roteadores",
                Descricao = "Otimização de sinal, criação de rede Mesh e cabeamento estruturado.",
                PrecoBase = 140.00m
            }
        );

        // 4. Perguntas Dinâmicas por Categoria (RF05)
        db.Perguntas.AddRange(
            new Pergunta
            {
                CategoriaId = catEletrica.Id,
                Texto = "Qual é a tensão do local (110V, 220V ou Bifásico/Trifásico)?",
                TipoResposta = TipoRespostaPergunta.MultiplaEscolha,
                Opcoes = "110V|220V|Bifásico / Trifásico|Não sei informar",
                Obrigatoria = true,
                Ordem = 1
            },
            new Pergunta
            {
                CategoriaId = catEletrica.Id,
                Texto = "O disjuntor está desarmando ou há cheiro de queimado?",
                TipoResposta = TipoRespostaPergunta.SimNao,
                Obrigatoria = true,
                Ordem = 2
            },
            new Pergunta
            {
                CategoriaId = catHidraulica.Id,
                Texto = "O vazamento é contínuo ou ocorre apenas ao abrir algum registro?",
                TipoResposta = TipoRespostaPergunta.MultiplaEscolha,
                Opcoes = "Contínuo|Apenas ao usar registro/torneira|Entupimento|Instalação nova",
                Obrigatoria = true,
                Ordem = 1
            },
            new Pergunta
            {
                CategoriaId = catHidraulica.Id,
                Texto = "O registro geral do imóvel fecha corretamente?",
                TipoResposta = TipoRespostaPergunta.SimNao,
                Obrigatoria = true,
                Ordem = 2
            },
            new Pergunta
            {
                CategoriaId = catClimatizacao.Id,
                Texto = "Qual a capacidade do aparelho em BTUs (ex: 9000, 12000, 18000)?",
                TipoResposta = TipoRespostaPergunta.Numero,
                Obrigatoria = true,
                Ordem = 1
            },
            new Pergunta
            {
                CategoriaId = catTecnologia.Id,
                Texto = "Qual o principal sintoma ou necessidade técnica?",
                TipoResposta = TipoRespostaPergunta.Texto,
                Obrigatoria = true,
                Ordem = 1
            }
        );

        await db.SaveChangesAsync();
    }
}
