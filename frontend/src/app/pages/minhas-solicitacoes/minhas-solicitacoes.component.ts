import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { environment } from '../../../environments/environment';
import {
  Solicitacao,
  StatusOrcamento,
  StatusSolicitacao
} from '../../core/models/api.models';

@Component({
  selector: 'app-minhas-solicitacoes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container">
      <div class="page-header head-row">
        <div>
          <h1>Minhas Solicitações</h1>
          <p>Acompanhe o andamento, histórico de status e responda aos orçamentos recebidos.</p>
        </div>
        <a routerLink="/solicitar" class="btn btn-primary">+ Nova Solicitação</a>
      </div>

      @if (mensagem()) {
        <div class="alert alert-success">{{ mensagem() }}</div>
      }

      @if (carregando()) {
        <p class="muted">Carregando solicitações...</p>
      } @else if (solicitacoes().length === 0) {
        <div class="card">
          <p>Você ainda não possui solicitações registradas.</p>
          <a routerLink="/catalogo" class="btn btn-outline btn-sm">Explorar Catálogo</a>
        </div>
      } @else {
        <div class="req-list">
          @for (s of solicitacoes(); track s.id) {
            <div class="card req-card">
              <div class="req-top">
                <div>
                  <span class="badge">{{ s.categoriaNome }}</span>
                  <span class="badge badge-muted">#{{ s.id }}</span>
                  <h3>{{ s.servicoNome }}</h3>
                  <small class="muted">Aberta em {{ s.dataCriacao | date:'dd/MM/yyyy HH:mm' }} • Urgência: {{ s.urgenciaNome }}</small>
                </div>
                <span class="badge" [ngClass]="classeStatus(s.status)">{{ s.statusNome }}</span>
              </div>

              <p class="desc">{{ s.descricao }}</p>
              <p class="meta">📍 {{ s.endereco }}</p>
              @if (s.prestadorNome) {
                <p class="meta">👷 Prestador responsável: <strong>{{ s.prestadorNome }}</strong></p>
              }

              @if (s.anexos.length > 0) {
                <div class="anexos">
                  <strong>Anexos:</strong>
                  @for (a of s.anexos; track a.id) {
                    <a [href]="baseUrl + a.caminhoArquivo" target="_blank" class="badge">{{ a.nomeArquivo }}</a>
                  }
                </div>
              }

              @if (s.orcamentos.length > 0) {
                <div class="quotes-box">
                  <h4>Orçamentos Recebidos</h4>
                  @for (o of s.orcamentos; track o.id) {
                    <div class="quote-item">
                      <div>
                        <strong>{{ o.valor | currency:'BRL':'symbol':'1.2-2' }}</strong>
                        <span> — Prazo: {{ o.prazoEstimado }} ({{ o.prestadorNome }})</span>
                        <p>{{ o.descricaoServico }}</p>
                        <small class="muted">Válido até {{ o.validade | date:'dd/MM/yyyy' }} • Status: {{ o.statusNome }}</small>
                      </div>
                      @if (o.status === StatusOrcamento.Pendente) {
                        <div class="quote-actions">
                          <button type="button" class="btn btn-accent btn-sm" (click)="responderOrcamento(o.id, true)">Aceitar</button>
                          <button type="button" class="btn btn-danger btn-sm" (click)="responderOrcamento(o.id, false)">Recusar</button>
                        </div>
                      }
                    </div>
                  }
                </div>
              }

              <details class="history-details">
                <summary>Ver histórico de alterações ({{ s.historicoStatus.length }})</summary>
                <ul>
                  @for (h of s.historicoStatus; track h.id) {
                    <li>
                      <strong>{{ h.statusNovoNome }}</strong> — {{ h.dataAlteracao | date:'dd/MM/yyyy HH:mm' }}
                      @if (h.observacao) { <span>({{ h.observacao }})</span> }
                    </li>
                  }
                </ul>
              </details>

              <div class="req-actions">
                <a [href]="s.whatsAppLink" target="_blank" rel="noopener" class="btn btn-accent btn-sm">
                  Falar no WhatsApp
                </a>
                @if (s.status !== StatusSolicitacao.ServicoConcluido && s.status !== StatusSolicitacao.SolicitacaoCancelada) {
                  <button type="button" class="btn btn-danger btn-sm" (click)="cancelar(s.id)">Cancelar</button>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .head-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .req-list { display: flex; flex-direction: column; gap: 1.2rem; margin-bottom: 3rem; }
    .req-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      h3 { margin: 0.45rem 0 0.2rem; }
      .badge { margin-right: 0.35rem; }
    }
    .desc { margin: 0.85rem 0 0.4rem; }
    .meta { margin: 0.2rem 0; font-size: 0.88rem; color: var(--text-muted); }
    .anexos { display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center; margin-top: 0.75rem; font-size: 0.86rem; }
    .quotes-box {
      margin-top: 1rem;
      padding: 0.9rem 1rem;
      border-radius: 9px;
      background: var(--surface-alt);
      h4 { margin: 0 0 0.65rem; }
    }
    .quote-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.85rem;
      padding: 0.65rem 0;
      border-top: 1px solid var(--border);
      &:first-of-type { border-top: none; padding-top: 0; }
      p { margin: 0.25rem 0; font-size: 0.9rem; }
    }
    .quote-actions { display: flex; gap: 0.5rem; }
    .history-details {
      margin-top: 0.9rem;
      font-size: 0.86rem;
      color: var(--text-muted);
      summary { cursor: pointer; font-weight: 600; color: var(--text); }
      ul { margin: 0.5rem 0 0; padding-left: 1.1rem; }
      li { margin-bottom: 0.25rem; }
    }
    .req-actions {
      display: flex;
      gap: 0.6rem;
      flex-wrap: wrap;
      margin-top: 1rem;
      padding-top: 0.9rem;
      border-top: 1px solid var(--border);
    }
    .muted { color: var(--text-muted); }
  `]
})
export class MinhasSolicitacoesComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly baseUrl = environment.baseUrl;
  readonly StatusSolicitacao = StatusSolicitacao;
  readonly StatusOrcamento = StatusOrcamento;

  readonly solicitacoes = signal<Solicitacao[]>([]);
  readonly carregando = signal(true);
  readonly mensagem = signal<string | null>(null);

  ngOnInit() {
    this.carregar();
  }

  carregar() {
    this.carregando.set(true);
    this.api.listarSolicitacoes().subscribe({
      next: (lista) => {
        this.solicitacoes.set(lista);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false)
    });
  }

  responderOrcamento(orcamentoId: number, aceitar: boolean) {
    this.api.responderOrcamento(orcamentoId, aceitar).subscribe({
      next: () => {
        this.mensagem.set(aceitar ? 'Orçamento aceito! Serviço confirmado.' : 'Orçamento recusado.');
        this.carregar();
      }
    });
  }

  cancelar(id: number) {
    this.api.atualizarStatusSolicitacao(id, {
      status: StatusSolicitacao.SolicitacaoCancelada,
      observacao: 'Cancelada pelo cliente.'
    }).subscribe({
      next: () => {
        this.mensagem.set(`Solicitação #${id} cancelada.`);
        this.carregar();
      }
    });
  }

  classeStatus(status: StatusSolicitacao): string {
    switch (status) {
      case StatusSolicitacao.ServicoConfirmado:
      case StatusSolicitacao.ServicoConcluido:
        return 'badge-success';
      case StatusSolicitacao.AguardandoConfirmacaoCliente:
      case StatusSolicitacao.OrcamentoDisponivel:
      case StatusSolicitacao.EmAnalise:
        return 'badge-warning';
      case StatusSolicitacao.SolicitacaoCancelada:
      case StatusSolicitacao.SolicitacaoRecusada:
        return 'badge-danger';
      default:
        return '';
    }
  }
}
