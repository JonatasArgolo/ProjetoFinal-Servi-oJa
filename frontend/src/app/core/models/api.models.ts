export enum TipoUsuario {
  Cliente = 1,
  Prestador = 2,
  Admin = 3
}

export enum UrgenciaSolicitacao {
  Baixa = 1,
  Media = 2,
  Alta = 3,
  Emergencia = 4
}

export enum StatusSolicitacao {
  SolicitacaoEnviada = 1,
  EmAnalise = 2,
  OrcamentoDisponivel = 3,
  AguardandoConfirmacaoCliente = 4,
  ServicoConfirmado = 5,
  ServicoEmAndamento = 6,
  ServicoConcluido = 7,
  SolicitacaoCancelada = 8,
  SolicitacaoRecusada = 9
}

export enum StatusOrcamento {
  Pendente = 1,
  Aceito = 2,
  Recusado = 3,
  Expirado = 4
}

export enum TipoRespostaPergunta {
  Texto = 1,
  Numero = 2,
  SimNao = 3,
  MultiplaEscolha = 4
}

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  endereco?: string;
  tipoUsuario: TipoUsuario;
  tipoUsuarioNome: string;
  dataCadastro: string;
  ativo: boolean;
  prestadorId?: number;
}

export interface AuthResponse {
  token: string;
  expiraEm: string;
  usuario: Usuario;
}

export interface Categoria {
  id: number;
  nome: string;
  descricao: string;
  icone?: string;
  totalServicos: number;
}

export interface Servico {
  id: number;
  categoriaId: number;
  categoriaNome: string;
  nome: string;
  descricao: string;
  precoBase?: number;
  ativo: boolean;
}

export interface Pergunta {
  id: number;
  categoriaId: number;
  texto: string;
  tipoResposta: TipoRespostaPergunta;
  opcoes: string[];
  obrigatoria: boolean;
  ordem: number;
}

export interface Prestador {
  id: number;
  usuarioId: number;
  nome: string;
  email: string;
  telefoneContato: string;
  fotoPerfilUrl?: string;
  descricao: string;
  especialidade: string;
  regiaoAtendimento: string;
}

export interface Resposta {
  id: number;
  perguntaId: number;
  perguntaTexto: string;
  valor: string;
}

export interface Anexo {
  id: number;
  nomeArquivo: string;
  caminhoArquivo: string;
  tipoArquivo: string;
  dataUpload: string;
}

export interface HistoricoStatus {
  id: number;
  statusAnterior?: StatusSolicitacao;
  statusNovo: StatusSolicitacao;
  statusNovoNome: string;
  observacao?: string;
  alteradoPorNome?: string;
  dataAlteracao: string;
}

export interface Orcamento {
  id: number;
  solicitacaoId: number;
  prestadorId: number;
  prestadorNome: string;
  valor: number;
  descricaoServico: string;
  prazoEstimado: string;
  dataEmissao: string;
  validade: string;
  status: StatusOrcamento;
  statusNome: string;
}

export interface Solicitacao {
  id: number;
  clienteId: number;
  clienteNome: string;
  clienteTelefone: string;
  servicoId: number;
  servicoNome: string;
  categoriaId: number;
  categoriaNome: string;
  prestadorId?: number;
  prestadorNome?: string;
  prestadorTelefone?: string;
  descricao: string;
  endereco: string;
  urgencia: UrgenciaSolicitacao;
  urgenciaNome: string;
  disponibilidadeHorarios?: string;
  informacoesAdicionais?: string;
  dataCriacao: string;
  status: StatusSolicitacao;
  statusNome: string;
  whatsAppLink: string;
  respostas: Resposta[];
  anexos: Anexo[];
  orcamentos: Orcamento[];
  historicoStatus: HistoricoStatus[];
}

export interface Notificacao {
  id: number;
  solicitacaoId?: number;
  titulo: string;
  mensagem: string;
  dataCriacao: string;
  lida: boolean;
}
