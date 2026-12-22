import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Categoria, Prestador, Servico } from '../../core/models/api.models';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container">
      <div class="page-header">
        <h1>Catálogo de Serviços e Prestadores</h1>
        <p>Navegue livremente pelos serviços disponíveis, filtre por categoria e solicite atendimento.</p>
      </div>

      <div class="card filter-bar">
        <div class="filter-inputs">
          <input
            type="text"
            [(ngModel)]="busca"
            (ngModelChange)="buscarServicos()"
            placeholder="Buscar serviço por nome ou descrição..."
          />
          <select [(ngModel)]="categoriaSelecionada" (ngModelChange)="buscarServicos()">
            <option [ngValue]="undefined">Todas as categorias</option>
            @for (cat of categorias(); track cat.id) {
              <option [ngValue]="cat.id">{{ cat.nome }}</option>
            }
          </select>
        </div>
      </div>

      @if (carregando()) {
        <p class="muted">Carregando catálogo...</p>
      } @else if (servicos().length === 0) {
        <div class="card empty-state">
          <p>Nenhum serviço encontrado para o filtro informado.</p>
        </div>
      } @else {
        <div class="services-grid">
          @for (servico of servicos(); track servico.id) {
            <div class="card service-card">
              <div>
                <span class="badge">{{ servico.categoriaNome }}</span>
                <h3>{{ servico.nome }}</h3>
                <p>{{ servico.descricao }}</p>
              </div>
              <div class="service-footer">
                <div class="price">
                  @if (servico.precoBase) {
                    <small>A partir de</small>
                    <strong>{{ servico.precoBase | currency:'BRL':'symbol':'1.2-2' }}</strong>
                  } @else {
                    <small>Valor</small>
                    <strong>Sob orçamento</strong>
                  }
                </div>
                <div class="card-actions">
                  <button type="button" class="btn btn-outline btn-sm" (click)="servicoDetalhe.set(servico)">Detalhes</button>
                  <a [routerLink]="['/solicitar']" [queryParams]="{ servicoId: servico.id }" class="btn btn-primary btn-sm">
                    Solicitar
                  </a>
                </div>
              </div>
            </div>
          }
        </div>
      }

      @if (servicoDetalhe(); as det) {
        <div class="modal-backdrop" (click)="servicoDetalhe.set(null)">
          <div class="card modal-box" (click)="$event.stopPropagation()">
            <span class="badge">{{ det.categoriaNome }}</span>
            <h2>{{ det.nome }}</h2>
            <p>{{ det.descricao }}</p>
            <p class="price-detail">
              Valor base estimado:
              <strong>{{ det.precoBase ? (det.precoBase | currency:'BRL':'symbol':'1.2-2') : 'Definido após análise' }}</strong>
            </p>
            <div class="modal-actions">
              <button type="button" class="btn btn-outline" (click)="servicoDetalhe.set(null)">Fechar</button>
              <a [routerLink]="['/solicitar']" [queryParams]="{ servicoId: det.id }" class="btn btn-primary">
                Preencher Questionário
              </a>
            </div>
          </div>
        </div>
      }

      <section class="providers-section">
        <h2>Profissionais Cadastrados</h2>
        <div class="grid-2">
          @for (p of prestadores(); track p.id) {
            <div class="card provider-card">
              <div class="provider-top">
                <div class="avatar">{{ p.nome.charAt(0) }}</div>
                <div>
                  <h3>{{ p.nome }}</h3>
                  <span class="badge badge-success">{{ p.especialidade }}</span>
                </div>
              </div>
              <p>{{ p.descricao }}</p>
              <div class="provider-meta">
                <span>📍 {{ p.regiaoAtendimento }}</span>
                <span>📞 {{ p.telefoneContato }}</span>
              </div>
            </div>
          }
        </div>
      </section>
    </div>
  `,
  styles: [`
    .filter-bar { margin-bottom: 1.5rem; }
    .filter-inputs {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 0.85rem;
      input, select {
        padding: 0.65rem 0.85rem;
        border: 1px solid var(--border);
        border-radius: 8px;
        font-family: inherit;
        background: var(--input-bg);
        color: var(--text);
      }
    }
    .services-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.25rem;
    }
    .service-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1rem;
      min-width: 0;
      h3 { margin: 0.65rem 0 0.4rem; }
      p { margin: 0; color: var(--text-muted); font-size: 0.92rem; }
    }
    .service-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem;
      border-top: 1px solid var(--border);
      padding-top: 0.85rem;
    }
    .price {
      display: flex;
      flex-direction: column;
      white-space: nowrap;
      small { font-size: 0.75rem; color: var(--text-muted); }
      strong { font-size: 1rem; color: var(--text); }
    }
    .card-actions {
      display: flex;
      gap: 0.5rem;
      flex-shrink: 0;
    }
    .providers-section {
      margin: 2.75rem 0 3rem;
      h2 { margin-bottom: 1rem; }
    }
    .provider-top {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      margin-bottom: 0.75rem;
      h3 { margin: 0 0 0.2rem; }
    }
    .avatar {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: var(--primary-soft);
      color: var(--primary-dark);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 1.1rem;
    }
    .provider-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      font-size: 0.85rem;
      color: var(--text-muted);
    }
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      z-index: 100;
    }
    .modal-box { max-width: 500px; width: 100%; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 0.65rem; margin-top: 1.2rem; }
    .muted { color: var(--text-muted); }
    @media (max-width: 680px) {
      .filter-inputs { grid-template-columns: 1fr; }
    }
  `]
})
export class CatalogoComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);

  readonly categorias = signal<Categoria[]>([]);
  readonly servicos = signal<Servico[]>([]);
  readonly prestadores = signal<Prestador[]>([]);
  readonly carregando = signal(true);
  readonly servicoDetalhe = signal<Servico | null>(null);

  busca = '';
  categoriaSelecionada?: number;

  ngOnInit() {
    const catParam = this.route.snapshot.queryParamMap.get('categoriaId');
    if (catParam) this.categoriaSelecionada = Number(catParam);

    this.api.listarCategorias().subscribe((c) => this.categorias.set(c));
    this.api.listarPrestadores().subscribe((p) => this.prestadores.set(p));
    this.buscarServicos();
  }

  buscarServicos() {
    this.carregando.set(true);
    this.api.listarServicos(this.busca, this.categoriaSelecionada).subscribe({
      next: (lista) => {
        this.servicos.set(lista);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false)
    });
  }
}
