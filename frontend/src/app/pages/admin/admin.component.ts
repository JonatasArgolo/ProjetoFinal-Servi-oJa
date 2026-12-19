import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import {
  Categoria,
  Prestador,
  Servico,
  Solicitacao,
  StatusSolicitacao,
  Usuario
} from '../../core/models/api.models';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <div class="page-header">
        <h1>Painel Administrativo e Operacional</h1>
        <p>Gerencie solicitações, encaminhe para prestadores, emita orçamentos e organize o catálogo.</p>
      </div>

      <div class="tabs">
        <button type="button" class="btn btn-sm" [class.btn-primary]="aba() === 'solicitacoes'" [class.btn-outline]="aba() !== 'solicitacoes'" (click)="aba.set('solicitacoes')">
          Solicitações ({{ solicitacoes().length }})
        </button>
        @if (auth.isAdmin()) {
          <button type="button" class="btn btn-sm" [class.btn-primary]="aba() === 'catalogo'" [class.btn-outline]="aba() !== 'catalogo'" (click)="aba.set('catalogo')">
            Catálogo (Categorias & Serviços)
          </button>
          <button type="button" class="btn btn-sm" [class.btn-primary]="aba() === 'usuarios'" [class.btn-outline]="aba() !== 'usuarios'" (click)="aba.set('usuarios')">
            Usuários & Prestadores
          </button>
        }
      </div>

      @if (feedback()) {
        <div class="alert alert-success">{{ feedback() }}</div>
      }
      @if (erro()) {
        <div class="alert alert-error">{{ erro() }}</div>
      }

      @if (aba() === 'solicitacoes') {
        <div class="req-list">
          @for (s of solicitacoes(); track s.id) {
            <div class="card">
              <div class="row-top">
                <div>
                  <span class="badge">#{{ s.id }} • {{ s.categoriaNome }}</span>
                  @if (!s.prestadorId) {
                    <span class="badge badge-muted">Disponível (sem prestador)</span>
                  }
                  <h3>{{ s.servicoNome }}</h3>
                  <small class="muted">
                    Cliente: {{ s.clienteNome }} ({{ s.clienteTelefone }}) • {{ s.endereco }}
                    @if (s.prestadorNome) {
                      <span> • Prestador: <strong>{{ s.prestadorNome }}</strong></span>
                    }
                  </small>
                </div>
                <span class="badge badge-warning">{{ s.statusNome }}</span>
              </div>

              <p>{{ s.descricao }}</p>

              @if (s.respostas.length > 0) {
                <div class="answers-box">
                  @for (r of s.respostas; track r.id) {
                    <div><strong>{{ r.perguntaTexto }}:</strong> {{ r.valor }}</div>
                  }
                </div>
              }

              <div class="admin-controls grid-2">
                <div class="control-block">
                  <h4>Atualizar Status / Encaminhar</h4>
                  <div class="form-group">
                    <label>Novo status</label>
                    <select [(ngModel)]="statusEdit[s.id]">
                      <option [ngValue]="StatusSolicitacao.SolicitacaoEnviada">Solicitação enviada</option>
                      <option [ngValue]="StatusSolicitacao.EmAnalise">Em análise</option>
                      <option [ngValue]="StatusSolicitacao.OrcamentoDisponivel">Orçamento disponível</option>
                      <option [ngValue]="StatusSolicitacao.AguardandoConfirmacaoCliente">Aguardando confirmação</option>
                      <option [ngValue]="StatusSolicitacao.ServicoConfirmado">Serviço confirmado</option>
                      <option [ngValue]="StatusSolicitacao.ServicoEmAndamento">Serviço em andamento</option>
                      <option [ngValue]="StatusSolicitacao.ServicoConcluido">Serviço concluído</option>
                      <option [ngValue]="StatusSolicitacao.SolicitacaoCancelada">Solicitação cancelada</option>
                      <option [ngValue]="StatusSolicitacao.SolicitacaoRecusada">Solicitação recusada</option>
                    </select>
                  </div>

                  @if (auth.isAdmin()) {
                    <div class="form-group">
                      <label>Prestador atribuído</label>
                      <select [(ngModel)]="prestadorEdit[s.id]">
                        <option [ngValue]="undefined">Selecione um prestador...</option>
                        @for (p of prestadores(); track p.id) {
                          <option [ngValue]="p.id">{{ p.nome }} ({{ p.especialidade }})</option>
                        }
                      </select>
                    </div>
                  }

                  <div class="form-group">
                    <label>Observação</label>
                    <input type="text" [(ngModel)]="obsEdit[s.id]" placeholder="Motivo ou detalhe da atualização" />
                  </div>
                  <button type="button" class="btn btn-primary btn-sm" (click)="salvarStatus(s.id)">Salvar Status</button>
                </div>

                <div class="control-block">
                  <h4>Emitir Orçamento</h4>
                  <div class="grid-2">
                    <div class="form-group">
                      <label>Valor (R$)</label>
                      <input type="number" [(ngModel)]="orcamentoValor[s.id]" placeholder="250.00" />
                    </div>
                    <div class="form-group">
                      <label>Prazo estimado</label>
                      <input type="text" [(ngModel)]="orcamentoPrazo[s.id]" placeholder="Ex: 2 dias úteis" />
                    </div>
                  </div>
                  <div class="form-group">
                    <label>Descrição do orçamento</label>
                    <input type="text" [(ngModel)]="orcamentoDesc[s.id]" placeholder="Materiais e mão de obra inclusos" />
                  </div>
                  <button type="button" class="btn btn-accent btn-sm" (click)="emitirOrcamento(s)">Enviar Orçamento</button>
                </div>
              </div>
            </div>
          }
        </div>
      }

      @if (aba() === 'catalogo' && auth.isAdmin()) {
        <div class="grid-2">
          <div class="card">
            <h3>Nova Categoria</h3>
            <div class="form-group">
              <label>Nome</label>
              <input type="text" [(ngModel)]="novaCatNome" />
            </div>
            <div class="form-group">
              <label>Descrição</label>
              <textarea [(ngModel)]="novaCatDesc" rows="2"></textarea>
            </div>
            <button type="button" class="btn btn-primary btn-sm" (click)="criarCategoria()">Cadastrar Categoria</button>
          </div>

          <div class="card">
            <h3>Novo Serviço</h3>
            <div class="form-group">
              <label>Categoria</label>
              <select [(ngModel)]="novoServCatId">
                @for (c of categorias(); track c.id) {
                  <option [ngValue]="c.id">{{ c.nome }}</option>
                }
              </select>
            </div>
            <div class="form-group">
              <label>Nome do serviço</label>
              <input type="text" [(ngModel)]="novoServNome" />
            </div>
            <div class="form-group">
              <label>Descrição</label>
              <textarea [(ngModel)]="novoServDesc" rows="2"></textarea>
            </div>
            <div class="form-group">
              <label>Preço base (R$)</label>
              <input type="number" [(ngModel)]="novoServPreco" />
            </div>
            <button type="button" class="btn btn-primary btn-sm" (click)="criarServico()">Cadastrar Serviço</button>
          </div>
        </div>
      }

      @if (aba() === 'usuarios' && auth.isAdmin()) {
        <div class="grid-2">
          <div class="card">
            <h3>Usuários Cadastrados ({{ usuarios().length }})</h3>
            <ul class="simple-list">
              @for (u of usuarios(); track u.id) {
                <li>
                  <strong>{{ u.nome }}</strong> ({{ u.tipoUsuarioNome }})<br />
                  <small class="muted">{{ u.email }} • {{ u.telefone }}</small>
                </li>
              }
            </ul>
          </div>
          <div class="card">
            <h3>Prestadores ({{ prestadores().length }})</h3>
            <ul class="simple-list">
              @for (p of prestadores(); track p.id) {
                <li>
                  <strong>{{ p.nome }}</strong> — {{ p.especialidade }}<br />
                  <small class="muted">{{ p.regiaoAtendimento }} • {{ p.telefoneContato }}</small>
                </li>
              }
            </ul>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .tabs { display: flex; gap: 0.65rem; flex-wrap: wrap; margin-bottom: 1.4rem; }
    .req-list { display: flex; flex-direction: column; gap: 1.25rem; margin-bottom: 3rem; }
    .row-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      h3 { margin: 0.45rem 0 0.2rem; }
    }
    .answers-box {
      background: var(--bg);
      padding: 0.75rem 1rem;
      border-radius: 8px;
      font-size: 0.88rem;
      margin-bottom: 1rem;
    }
    .admin-controls {
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border);
    }
    .control-block {
      background: var(--bg);
      padding: 1rem;
      border-radius: 9px;
      h4 { margin: 0 0 0.75rem; }
    }
    .simple-list {
      list-style: none;
      padding: 0;
      margin: 0;
      li {
        padding: 0.65rem 0;
        border-bottom: 1px solid var(--border);
        &:last-child { border-bottom: none; }
      }
    }
    .muted { color: var(--text-muted); }
  `]
})
export class AdminComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  readonly StatusSolicitacao = StatusSolicitacao;

  readonly aba = signal<'solicitacoes' | 'catalogo' | 'usuarios'>('solicitacoes');
  readonly solicitacoes = signal<Solicitacao[]>([]);
  readonly categorias = signal<Categoria[]>([]);
  readonly servicos = signal<Servico[]>([]);
  readonly prestadores = signal<Prestador[]>([]);
  readonly usuarios = signal<Usuario[]>([]);
  readonly feedback = signal<string | null>(null);
  readonly erro = signal<string | null>(null);

  statusEdit: Record<number, StatusSolicitacao> = {};
  prestadorEdit: Record<number, number | undefined> = {};
  obsEdit: Record<number, string> = {};

  orcamentoValor: Record<number, number> = {};
  orcamentoPrazo: Record<number, string> = {};
  orcamentoDesc: Record<number, string> = {};

  novaCatNome = '';
  novaCatDesc = '';
  novoServCatId?: number;
  novoServNome = '';
  novoServDesc = '';
  novoServPreco?: number;

  ngOnInit() {
    this.carregarTudo();
  }

  carregarTudo() {
    this.api.listarSolicitacoes().subscribe((lista) => {
      this.solicitacoes.set(lista);
      for (const s of lista) {
        this.statusEdit[s.id] = s.status;
        this.prestadorEdit[s.id] = s.prestadorId;
      }
    });
    this.api.listarPrestadores().subscribe((p) => this.prestadores.set(p));
    this.api.listarCategorias().subscribe((c) => {
      this.categorias.set(c);
      if (c.length > 0 && !this.novoServCatId) this.novoServCatId = c[0].id;
    });
    if (this.auth.isAdmin()) {
      this.api.listarUsuarios().subscribe((u) => this.usuarios.set(u));
    }
  }

  salvarStatus(solicitacaoId: number) {
    this.erro.set(null);
    this.feedback.set(null);
    this.api.atualizarStatusSolicitacao(solicitacaoId, {
      status: this.statusEdit[solicitacaoId],
      prestadorId: this.prestadorEdit[solicitacaoId],
      observacao: this.obsEdit[solicitacaoId]
    }).subscribe({
      next: () => {
        this.feedback.set(`Solicitação #${solicitacaoId} atualizada com sucesso.`);
        this.carregarTudo();
      },
      error: (err) => this.erro.set(err?.error?.erro ?? 'Erro ao atualizar status.')
    });
  }

  emitirOrcamento(s: Solicitacao) {
    this.erro.set(null);
    this.feedback.set(null);
    const prestadorId = this.auth.currentUser()?.prestadorId ?? this.prestadorEdit[s.id] ?? s.prestadorId;
    if (!prestadorId) {
      this.erro.set('Selecione ou atribua um prestador para emitir o orçamento.');
      return;
    }

    const valor = Number(this.orcamentoValor[s.id]);
    const prazo = this.orcamentoPrazo[s.id]?.trim();
    const desc = this.orcamentoDesc[s.id]?.trim();

    if (!valor || !prazo || !desc) {
      this.erro.set('Informe valor, prazo estimado e descrição do orçamento.');
      return;
    }

    this.api.criarOrcamento({
      solicitacaoId: s.id,
      prestadorId,
      valor,
      prazoEstimado: prazo,
      descricaoServico: desc,
      validadeDias: 7
    }).subscribe({
      next: () => {
        this.feedback.set(`Orçamento enviado para a solicitação #${s.id}.`);
        this.carregarTudo();
      },
      error: (err) => this.erro.set(err?.error?.erro ?? 'Erro ao emitir orçamento.')
    });
  }

  criarCategoria() {
    if (!this.novaCatNome.trim()) return;
    this.api.criarCategoria({ nome: this.novaCatNome, descricao: this.novaCatDesc }).subscribe({
      next: () => {
        this.feedback.set('Categoria criada com sucesso.');
        this.novaCatNome = '';
        this.novaCatDesc = '';
        this.carregarTudo();
      }
    });
  }

  criarServico() {
    if (!this.novoServCatId || !this.novoServNome.trim() || !this.novoServDesc.trim()) return;
    this.api.criarServico({
      categoriaId: this.novoServCatId,
      nome: this.novoServNome,
      descricao: this.novoServDesc,
      precoBase: this.novoServPreco,
      ativo: true
    }).subscribe({
      next: () => {
        this.feedback.set('Serviço cadastrado com sucesso.');
        this.novoServNome = '';
        this.novoServDesc = '';
        this.novoServPreco = undefined;
      }
    });
  }
}
