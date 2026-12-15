import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import {
  Categoria,
  Pergunta,
  Servico,
  Solicitacao,
  TipoRespostaPergunta,
  UrgenciaSolicitacao
} from '../../core/models/api.models';

@Component({
  selector: 'app-solicitar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container">
      <div class="page-header">
        <h1>Questionário de Solicitação de Serviço</h1>
        <p>Informe os detalhes do seu problema para receber avaliação e orçamento.</p>
      </div>

      @if (solicitacaoCriada(); as criada) {
        <div class="card success-card">
          <span class="badge badge-success">Solicitação #{{ criada.id }} registrada</span>
          <h2>Recebemos a sua solicitação!</h2>
          <p>
            O serviço <strong>{{ criada.servicoNome }}</strong> foi cadastrado com o status
            <strong>{{ criada.statusNome }}</strong>.
          </p>

          <div class="success-actions">
            <a [href]="criada.whatsAppLink" target="_blank" rel="noopener" class="btn btn-accent">
              Encaminhar via WhatsApp
            </a>
            <a routerLink="/minhas-solicitacoes" class="btn btn-primary">
              Acompanhar Solicitação
            </a>
            <button type="button" class="btn btn-outline" (click)="reiniciar()">Nova Solicitação</button>
          </div>
        </div>
      } @else {
        @if (erro()) {
          <div class="alert alert-error">{{ erro() }}</div>
        }

        <div class="card wizard-card">
          <div class="wizard-steps">
            <span [class.active]="etapa() === 1">1. Serviço e Detalhes</span>
            <span [class.active]="etapa() === 2">2. Perguntas da Categoria</span>
            <span [class.active]="etapa() === 3">3. Revisão e Envio</span>
          </div>

          @if (etapa() === 1) {
            <div class="grid-2">
              <div class="form-group">
                <label>Categoria</label>
                <select [(ngModel)]="categoriaId" (ngModelChange)="aoTrocarCategoria()">
                  <option [ngValue]="undefined">Selecione uma categoria...</option>
                  @for (c of categorias(); track c.id) {
                    <option [ngValue]="c.id">{{ c.nome }}</option>
                  }
                </select>
              </div>

              <div class="form-group">
                <label>Serviço desejado *</label>
                <select [(ngModel)]="servicoId" (ngModelChange)="aoTrocarServico()">
                  <option [ngValue]="undefined">Selecione um serviço...</option>
                  @for (s of servicosFiltrados(); track s.id) {
                    <option [ngValue]="s.id">{{ s.nome }}</option>
                  }
                </select>
              </div>
            </div>

            <div class="form-group">
              <label>Descrição detalhada do problema *</label>
              <textarea [(ngModel)]="descricao" rows="3" placeholder="Explique o que está acontecendo..."></textarea>
            </div>

            <div class="grid-2">
              <div class="form-group">
                <label>Endereço onde o serviço será realizado *</label>
                <input type="text" [(ngModel)]="endereco" placeholder="Rua, número, complemento e bairro" />
              </div>

              <div class="form-group">
                <label>Grau de urgência</label>
                <select [(ngModel)]="urgencia">
                  <option [ngValue]="UrgenciaSolicitacao.Baixa">Baixa</option>
                  <option [ngValue]="UrgenciaSolicitacao.Media">Média</option>
                  <option [ngValue]="UrgenciaSolicitacao.Alta">Alta</option>
                  <option [ngValue]="UrgenciaSolicitacao.Emergencia">Emergência</option>
                </select>
              </div>
            </div>

            <div class="grid-2">
              <div class="form-group">
                <label>Disponibilidade de horários</label>
                <input type="text" [(ngModel)]="disponibilidadeHorarios" placeholder="Ex: Segunda a sexta, das 09h às 17h" />
              </div>

              <div class="form-group">
                <label>Fotografia ou vídeo do problema (opcional)</label>
                <input type="file" accept="image/*,video/mp4" (change)="selecionarArquivo($event)" />
                @if (arquivoSelecionado) {
                  <small class="muted">Selecionado: {{ arquivoSelecionado.name }}</small>
                }
              </div>
            </div>

            <div class="form-group">
              <label>Informações adicionais</label>
              <input type="text" [(ngModel)]="informacoesAdicionais" placeholder="Observações de acesso, portaria, etc." />
            </div>

            <div class="wizard-actions">
              <button type="button" class="btn btn-primary" (click)="avancarParaPerguntas()">Próximo</button>
            </div>
          }

          @if (etapa() === 2) {
            @if (perguntas().length === 0) {
              <div class="alert alert-info">
                Esta categoria não possui perguntas específicas adicionais. Você pode avançar para revisar sua solicitação.
              </div>
            } @else {
              @for (p of perguntas(); track p.id) {
                <div class="form-group">
                  <label>
                    {{ p.texto }}
                    @if (p.obrigatoria) { <span class="req">*</span> }
                  </label>

                  @if (p.tipoResposta === TipoRespostaPergunta.MultiplaEscolha) {
                    <select [(ngModel)]="respostasMap[p.id]">
                      <option value="">Selecione...</option>
                      @for (op of p.opcoes; track op) {
                        <option [value]="op">{{ op }}</option>
                      }
                    </select>
                  } @else if (p.tipoResposta === TipoRespostaPergunta.SimNao) {
                    <select [(ngModel)]="respostasMap[p.id]">
                      <option value="">Selecione...</option>
                      <option value="Sim">Sim</option>
                      <option value="Não">Não</option>
                    </select>
                  } @else if (p.tipoResposta === TipoRespostaPergunta.Numero) {
                    <input type="number" [(ngModel)]="respostasMap[p.id]" />
                  } @else {
                    <input type="text" [(ngModel)]="respostasMap[p.id]" />
                  }
                </div>
              }
            }

            <div class="wizard-actions">
              <button type="button" class="btn btn-outline" (click)="etapa.set(1)">Voltar</button>
              <button type="button" class="btn btn-primary" (click)="avancarParaRevisao()">Revisar Solicitação</button>
            </div>
          }

          @if (etapa() === 3) {
            <h3>Revise os dados antes de enviar</h3>
            <div class="review-box">
              <p><strong>Serviço:</strong> {{ nomeServicoSelecionado() }}</p>
              <p><strong>Descrição:</strong> {{ descricao }}</p>
              <p><strong>Endereço:</strong> {{ endereco }}</p>
              <p><strong>Urgência:</strong> {{ nomeUrgencia() }}</p>
              @if (disponibilidadeHorarios) {
                <p><strong>Disponibilidade:</strong> {{ disponibilidadeHorarios }}</p>
              }
              @if (arquivoSelecionado) {
                <p><strong>Anexo:</strong> {{ arquivoSelecionado.name }}</p>
              }
              @for (p of perguntas(); track p.id) {
                @if (respostasMap[p.id]) {
                  <p><strong>{{ p.texto }}:</strong> {{ respostasMap[p.id] }}</p>
                }
              }
            </div>

            <div class="wizard-actions">
              <button type="button" class="btn btn-outline" (click)="etapa.set(2)">Voltar</button>
              <button type="button" class="btn btn-primary" [disabled]="enviando()" (click)="enviar()">
                {{ enviando() ? 'Enviando solicitação...' : 'Confirmar e Enviar Solicitação' }}
              </button>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .wizard-card { margin-bottom: 3rem; }
    .wizard-steps {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--border);
      span {
        padding: 0.4rem 0.85rem;
        border-radius: 999px;
        font-size: 0.85rem;
        font-weight: 600;
        background: var(--bg);
        color: var(--text-muted);
        &.active {
          background: var(--primary);
          color: #fff;
        }
      }
    }
    .wizard-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      margin-top: 1.25rem;
    }
    .review-box {
      background: var(--bg);
      padding: 1rem 1.2rem;
      border-radius: 9px;
      border: 1px solid var(--border);
      p { margin: 0.45rem 0; }
    }
    .success-card {
      text-align: center;
      padding: 2.2rem 1.5rem;
      h2 { margin: 0.75rem 0 0.5rem; }
    }
    .success-actions {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-top: 1.4rem;
    }
    .req { color: var(--danger); }
    .muted { color: var(--text-muted); font-size: 0.82rem; }
  `]
})
export class SolicitarComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);

  readonly UrgenciaSolicitacao = UrgenciaSolicitacao;
  readonly TipoRespostaPergunta = TipoRespostaPergunta;

  readonly categorias = signal<Categoria[]>([]);
  readonly todosServicos = signal<Servico[]>([]);
  readonly servicosFiltrados = signal<Servico[]>([]);
  readonly perguntas = signal<Pergunta[]>([]);
  readonly etapa = signal<1 | 2 | 3>(1);
  readonly enviando = signal(false);
  readonly erro = signal<string | null>(null);
  readonly solicitacaoCriada = signal<Solicitacao | null>(null);

  categoriaId?: number;
  servicoId?: number;
  descricao = '';
  endereco = '';
  urgencia = UrgenciaSolicitacao.Media;
  disponibilidadeHorarios = '';
  informacoesAdicionais = '';
  arquivoSelecionado: File | null = null;
  respostasMap: Record<number, string> = {};

  ngOnInit() {
    const servicoParam = Number(this.route.snapshot.queryParamMap.get('servicoId'));

    this.api.listarCategorias().subscribe((c) => this.categorias.set(c));
    this.api.listarServicos().subscribe((s) => {
      this.todosServicos.set(s);
      this.servicosFiltrados.set(s);

      if (servicoParam) {
        const encontrado = s.find((item) => item.id === servicoParam);
        if (encontrado) {
          this.categoriaId = encontrado.categoriaId;
          this.aoTrocarCategoria();
          this.servicoId = encontrado.id;
          this.carregarPerguntas(encontrado.categoriaId);
        }
      }
    });
  }

  aoTrocarCategoria() {
    const todas = this.todosServicos();
    this.servicosFiltrados.set(
      this.categoriaId ? todas.filter((s) => s.categoriaId === this.categoriaId) : todas
    );
    this.servicoId = undefined;
    if (this.categoriaId) {
      this.carregarPerguntas(this.categoriaId);
    } else {
      this.perguntas.set([]);
    }
  }

  aoTrocarServico() {
    const s = this.todosServicos().find((x) => x.id === this.servicoId);
    if (s && s.categoriaId !== this.categoriaId) {
      this.categoriaId = s.categoriaId;
      this.carregarPerguntas(s.categoriaId);
    }
  }

  carregarPerguntas(categoriaId: number) {
    this.api.listarPerguntasPorCategoria(categoriaId).subscribe((lista) => {
      this.perguntas.set(lista);
    });
  }

  selecionarArquivo(event: Event) {
    const input = event.target as HTMLInputElement;
    this.arquivoSelecionado = input.files && input.files.length > 0 ? input.files[0] : null;
  }

  avancarParaPerguntas() {
    this.erro.set(null);
    if (!this.servicoId || !this.descricao.trim() || !this.endereco.trim()) {
      this.erro.set('Preencha o serviço desejado, a descrição do problema e o endereço.');
      return;
    }
    this.etapa.set(2);
  }

  avancarParaRevisao() {
    this.erro.set(null);
    for (const p of this.perguntas()) {
      if (p.obrigatoria && !this.respostasMap[p.id]?.toString().trim()) {
        this.erro.set(`Responda à pergunta obrigatória: "${p.texto}"`);
        return;
      }
    }
    this.etapa.set(3);
  }

  enviar() {
    if (!this.servicoId) return;
    this.erro.set(null);
    this.enviando.set(true);

    const respostas = Object.entries(this.respostasMap)
      .filter(([, v]) => v !== undefined && v !== null && v.toString().trim() !== '')
      .map(([k, v]) => ({ perguntaId: Number(k), valor: v.toString() }));

    this.api.criarSolicitacao({
      servicoId: this.servicoId,
      descricao: this.descricao,
      endereco: this.endereco,
      urgencia: this.urgencia,
      disponibilidadeHorarios: this.disponibilidadeHorarios || undefined,
      informacoesAdicionais: this.informacoesAdicionais || undefined,
      respostas
    }).subscribe({
      next: (criada) => {
        if (this.arquivoSelecionado) {
          this.api.uploadAnexo(criada.id, this.arquivoSelecionado).subscribe({
            next: () => {
              this.enviando.set(false);
              this.solicitacaoCriada.set(criada);
            },
            error: () => {
              this.enviando.set(false);
              this.solicitacaoCriada.set(criada);
            }
          });
        } else {
          this.enviando.set(false);
          this.solicitacaoCriada.set(criada);
        }
      },
      error: (err) => {
        this.enviando.set(false);
        this.erro.set(err?.error?.erro ?? 'Erro ao registrar solicitação.');
      }
    });
  }

  reiniciar() {
    this.solicitacaoCriada.set(null);
    this.etapa.set(1);
    this.descricao = '';
    this.informacoesAdicionais = '';
    this.arquivoSelecionado = null;
    this.respostasMap = {};
  }

  nomeServicoSelecionado() {
    return this.todosServicos().find((s) => s.id === this.servicoId)?.nome ?? '-';
  }

  nomeUrgencia() {
    switch (this.urgencia) {
      case UrgenciaSolicitacao.Baixa: return 'Baixa';
      case UrgenciaSolicitacao.Media: return 'Média';
      case UrgenciaSolicitacao.Alta: return 'Alta';
      case UrgenciaSolicitacao.Emergencia: return 'Emergência';
    }
  }
}
