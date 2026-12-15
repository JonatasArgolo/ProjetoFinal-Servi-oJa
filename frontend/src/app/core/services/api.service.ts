import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import {
  Anexo,
  Categoria,
  Notificacao,
  Orcamento,
  Pergunta,
  Prestador,
  Servico,
  Solicitacao,
  StatusSolicitacao,
  UrgenciaSolicitacao,
  Usuario
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Catálogo público
  listarCategorias() {
    return this.http.get<Categoria[]>(`${this.api}/categorias`);
  }

  criarCategoria(payload: { nome: string; descricao: string; icone?: string }) {
    return this.http.post<Categoria>(`${this.api}/categorias`, payload);
  }

  listarServicos(busca?: string, categoriaId?: number) {
    let params = new HttpParams();
    if (busca) params = params.set('busca', busca);
    if (categoriaId) params = params.set('categoriaId', categoriaId);
    return this.http.get<Servico[]>(`${this.api}/servicos`, { params });
  }

  criarServico(payload: { categoriaId: number; nome: string; descricao: string; precoBase?: number; ativo: boolean }) {
    return this.http.post<Servico>(`${this.api}/servicos`, payload);
  }

  listarPerguntasPorCategoria(categoriaId: number) {
    return this.http.get<Pergunta[]>(`${this.api}/categorias/${categoriaId}/perguntas`);
  }

  listarPrestadores(busca?: string) {
    let params = new HttpParams();
    if (busca) params = params.set('busca', busca);
    return this.http.get<Prestador[]>(`${this.api}/prestadores`, { params });
  }

  // Solicitações
  listarSolicitacoes(status?: StatusSolicitacao) {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<Solicitacao[]>(`${this.api}/solicitacoes`, { params });
  }

  criarSolicitacao(payload: {
    servicoId: number;
    descricao: string;
    endereco: string;
    urgencia: UrgenciaSolicitacao;
    disponibilidadeHorarios?: string;
    informacoesAdicionais?: string;
    respostas: { perguntaId: number; valor: string }[];
  }) {
    return this.http.post<Solicitacao>(`${this.api}/solicitacoes`, payload);
  }

  atualizarStatusSolicitacao(id: number, payload: { status: StatusSolicitacao; observacao?: string; prestadorId?: number }) {
    return this.http.patch<Solicitacao>(`${this.api}/solicitacoes/${id}/status`, payload);
  }

  uploadAnexo(solicitacaoId: number, arquivo: File) {
    const formData = new FormData();
    formData.append('arquivo', arquivo);
    return this.http.post<Anexo>(`${this.api}/solicitacoes/${solicitacaoId}/anexos`, formData);
  }

  // Orçamentos
  criarOrcamento(payload: {
    solicitacaoId: number;
    prestadorId: number;
    valor: number;
    descricaoServico: string;
    prazoEstimado: string;
    validadeDias: number;
  }) {
    return this.http.post<Orcamento>(`${this.api}/orcamentos`, payload);
  }

  responderOrcamento(orcamentoId: number, aceitar: boolean, observacao?: string) {
    return this.http.post<Orcamento>(`${this.api}/orcamentos/${orcamentoId}/responder`, { aceitar, observacao });
  }

  // Notificações e Usuários
  listarNotificacoes() {
    return this.http.get<Notificacao[]>(`${this.api}/notificacoes`);
  }

  marcarNotificacaoLida(id: number) {
    return this.http.patch<Notificacao>(`${this.api}/notificacoes/${id}/lida`, {});
  }

  marcarTodasLidas() {
    return this.http.patch<void>(`${this.api}/notificacoes/ler-todas`, {});
  }

  listarUsuarios() {
    return this.http.get<Usuario[]>(`${this.api}/usuarios`);
  }
}
