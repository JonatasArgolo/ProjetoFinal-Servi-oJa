# Documentação Funcional — Plataforma ServiçoJá

## 1. Objetivo do Sistema
A **ServiçoJá** tem como objetivo centralizar e simplificar a comunicação entre clientes e prestadores de serviços. Por meio de um catálogo público e de um questionário interativo adaptado por categoria, o cliente descreve seu problema de forma organizada, encaminha os detalhes pelo WhatsApp e acompanha todo o ciclo de atendimento — da análise inicial e emissão de orçamento até a conclusão do serviço.

## 2. Perfis de Acesso
1. **Visitante (não autenticado):** acessa a Home Page, o catálogo de serviços, a busca por nome/categoria e os perfis públicos dos prestadores.
2. **Cliente:** realiza cadastro/login, responde ao questionário de solicitação com anexos, acompanha seus pedidos, recebe notificações, conversa via link do WhatsApp e aceita ou recusa orçamentos.
3. **Prestador de Serviços:** visualiza solicitações atribuídas, atualiza o andamento do serviço e emite orçamentos.
4. **Administrador:** gerencia categorias, serviços, perguntas, clientes, prestadores, solicitações e orçamentos no Painel Administrativo.

## 3. Regras de Negócio (RN)
- **RN01 — Acesso ao questionário:** somente usuários autenticados podem enviar solicitações de serviços.
- **RN02 — Navegação pública:** Home Page, catálogo de serviços e informações públicas dos prestadores ficam acessíveis sem login.
- **RN03 — Identificação do cliente:** toda solicitação fica vinculada ao usuário autenticado que a criou (`ClienteId`).
- **RN04 — Elaboração do orçamento:** orçamentos são emitidos por um prestador/administrador vinculado à solicitação, com valor, descrição, prazo estimado e validade.
- **RN05 — Confirmação do serviço:** um serviço passa para `Serviço confirmado` somente após o aceite explícito do orçamento pelo cliente.
- **RN07 — Controle de permissões:** rotas e ações são restringidas por perfil (`Cliente`, `Prestador`, `Admin`), impedindo auto-cadastro administrativo e acesso indevido a solicitações de terceiros.
- **RN08 — Histórico rastreável:** toda alteração de status gera automaticamente um registro em `HistoricosStatus` com data/hora, autor e observação, além de notificação para o usuário interessado.

## 4. Funcionalidades Principais do MVP
- **RF01 — Página Inicial:** apresentação da plataforma, fluxo em 4 passos, principais categorias e contato.
- **RF02 — Catálogo de Serviços:** listagem pública, pesquisa por nome/categoria, visualização de detalhes e listagem de prestadores.
- **RF03 / RF04 — Cadastro e Autenticação JWT:** senhas protegidas com hash BCrypt, validação de e-mail único, emissão de token JWT e controle de sessão no Angular.
- **RF05 / RF06 — Questionário Dinâmico e Registro de Solicitações:** carregamento de perguntas específicas por categoria (texto, número, sim/não, múltipla escolha), revisão antes do envio e upload opcional de foto/vídeo.
- **RF07 — Integração com WhatsApp:** geração automática de link (`https://wa.me/...`) com resumo pré-preenchido da solicitação.
- **RF09 / RF10 — Orçamentos e Acompanhamento:** visualização de orçamentos, aceite/recusa pelo cliente, 9 estados de ciclo de vida e histórico completo de alterações.
- **RF11 — Painel Administrativo:** gestão centralizada de solicitações, atribuição de prestadores, emissão de orçamentos, categorias, serviços e usuários.
- **RF13 — Notificações Internas:** avisos na plataforma para criação de solicitações, mudanças de status e novos orçamentos.
