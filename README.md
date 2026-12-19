# ServiçoJá — Plataforma de Prestação de Serviços

Aplicação web completa para conectar clientes e prestadores de serviços por meio de catálogo público, questionário interativo por categoria, envio de solicitações com anexos, integração com WhatsApp, emissão/aceite de orçamentos e acompanhamento de status em tempo real.

## Links em Produção

- **Frontend (Vercel):** https://projeto-final-servi-o-ja.vercel.app
- **API (Render):** https://servicoja-api-ljpw.onrender.com
- **Swagger UI:** https://servicoja-api-ljpw.onrender.com/swagger
- **Health Check:** https://servicoja-api-ljpw.onrender.com/api/health
- **Banco de Dados:** MySQL gerenciado no Aiven

## Estrutura do Repositório

```text
projetoFinal/
├── backend/                  # ASP.NET Core Web API (.NET 10 + EF Core + MySQL)
│   ├── Controllers/          # Endpoints RESTful
│   ├── Data/                 # AppDbContext e DbSeeder
│   ├── DTOs/                 # Objetos de transferência de dados
│   ├── Helpers/              # Extensões de enum e gerador de link WhatsApp
│   ├── Mappings/             # Perfis do AutoMapper
│   ├── Migrations/           # Migrations do Entity Framework Core
│   ├── Models/               # Entidades de domínio e enums
│   ├── Services/             # Regras de negócio isoladas dos Controllers
│   └── Dockerfile            # Imagem pronta para deploy em nuvem
├── frontend/                 # Aplicação SPA em Angular
├── docs/
│   └── DOCUMENTACAO_FUNCIONAL.md
└── README.md
```

## Tecnologias Utilizadas

### Backend
- **C# / .NET 10** — ASP.NET Core Web API
- **Entity Framework Core 10** (`MySql.EntityFrameworkCore`)
- **MySQL 8.4** — Banco de dados relacional
- **JWT Bearer Authentication** + **BCrypt.Net-Next**
- **AutoMapper**
- **Swagger / OpenAPI** (`Swashbuckle.AspNetCore`)

### Frontend
- **Angular** (Standalone Components, Signals, Reactive/Template Forms, Guards e HTTP Interceptor)
- **SCSS** responsivo

## Como Executar Localmente

### Pré-requisitos
- [.NET 10 SDK](https://dotnet.microsoft.com/)
- [Node.js LTS](https://nodejs.org/)
- [MySQL Server 8.x](https://dev.mysql.com/) rodando na porta `3306`

### 1. Configurar o Backend (API)
1. Ajuste a *connection string* em `backend/appsettings.Development.json` conforme a senha do seu MySQL local (padrão configurado: `Server=localhost;Port=3306;Database=projeto_servicos_db;Uid=root;Pwd=root;`).
2. Execute a API:
```powershell
cd backend
dotnet run
```
Na primeira execução, a API aplica automaticamente as *migrations* (`MigrateAsync`) e popula dados iniciais (`DbSeeder`: categorias, serviços, perguntas dinâmicas e contas de demonstração).

- **API:** `http://localhost:5254`
- **Swagger UI:** `http://localhost:5254/swagger`
- **Health Check:** `http://localhost:5254/api/health`

### 2. Configurar o Frontend (Angular)
```powershell
cd frontend
npm install
npm start
```
Acesse no navegador: `http://localhost:4200`

### Contas de Demonstração (Seed Inicial)
- **Administrador:** `admin@servicos.com` / `Admin@123`
- **Prestador:** `carlos@prestador.com` / `Prestador@123`
- **Cliente:** `cliente@teste.com` / `Cliente@123`

## Variáveis de Ambiente para Produção

Ao realizar o *deploy* em nuvem (ex.: Render, Railway ou Azure), configure as variáveis de ambiente abaixo (sem versionar segredos no `appsettings.json`):

- `ConnectionStrings__DefaultConnection` (ou `MYSQL_CONNECTION_STRING`): string de conexão do MySQL externo.
- `Jwt__Key`: chave secreta JWT com no mínimo 32 caracteres.
- `Jwt__Issuer`: emissor do token (ex.: `ProjetoFinalAPI`).
- `Jwt__Audience`: público do token (ex.: `ProjetoFinalClient`).
- `Cors__AllowedOrigins__0`: URL do frontend publicado (ex.: `https://seu-app.vercel.app`).
- `WhatsApp__NumeroAtendimento`: número padrão para encaminhamento de solicitações (com DDI e DDD).

## Endpoints Principais da API

| Recurso | Método | Rota | Acesso | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| Saúde | `GET` | `/api/health` | Público | Verifica disponibilidade da API e conexão com MySQL |
| Auth | `POST` | `/api/auth/registrar` | Público | Cadastro de cliente ou prestador |
| Auth | `POST` | `/api/auth/login` | Público | Autenticação e emissão de token JWT |
| Categorias | `GET` | `/api/categorias` | Público | Lista categorias de serviços |
| Categorias | `GET` | `/api/categorias/{id}/perguntas` | Público | Lista perguntas dinâmicas da categoria |
| Categorias | `POST` / `PUT` | `/api/categorias` | Admin | Cadastra ou atualiza categorias |
| Serviços | `GET` | `/api/servicos` | Público | Catálogo com filtro `?busca=&categoriaId=` |
| Serviços | `GET` | `/api/servicos/{id}` | Público | Detalhes de um serviço |
| Serviços | `POST` / `PUT` | `/api/servicos` | Admin | Cadastra ou atualiza serviços |
| Prestadores | `GET` | `/api/prestadores` | Público | Lista profissionais cadastrados |
| Prestadores | `POST` / `PUT` | `/api/prestadores` | Admin / Prestador | Cria ou atualiza perfil de prestador |
| Solicitações | `GET` | `/api/solicitacoes` | Autenticado | Lista solicitações (filtradas por perfil) |
| Solicitações | `POST` | `/api/solicitacoes` | Autenticado | Cria solicitação via questionário + gera link WhatsApp |
| Solicitações | `PATCH` | `/api/solicitacoes/{id}/status` | Autenticado | Atualiza status, atribui prestador e grava histórico |
| Solicitações | `POST` | `/api/solicitacoes/{id}/anexos` | Autenticado | Upload de fotos/vídeos da solicitação |
| Orçamentos | `GET` | `/api/orcamentos/solicitacao/{id}` | Autenticado | Lista orçamentos da solicitação |
| Orçamentos | `POST` | `/api/orcamentos` | Admin / Prestador | Emite orçamento para uma solicitação |
| Orçamentos | `POST` | `/api/orcamentos/{id}/responder` | Cliente / Admin | Aceita ou recusa orçamento |
| Notificações | `GET` | `/api/notificacoes` | Autenticado | Lista notificações do usuário |
| Notificações | `PATCH` | `/api/notificacoes/{id}/lida` | Autenticado | Marca notificação como lida |
| Usuários | `GET` / `PUT` | `/api/usuarios/me` | Autenticado | Consulta/edita dados do usuário logado |
| Usuários | `GET` | `/api/usuarios` | Admin | Lista todos os usuários |
