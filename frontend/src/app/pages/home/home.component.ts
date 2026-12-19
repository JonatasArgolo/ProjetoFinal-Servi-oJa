import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Categoria } from '../../core/models/api.models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <span class="badge">Plataforma de Prestação de Serviços</span>
          <h1>Encontre profissionais qualificados e acompanhe seu serviço do orçamento à conclusão.</h1>
          <p class="hero-desc">
            Responda a um questionário rápido sobre o seu problema, receba um diagnóstico inicial,
            compare orçamentos transparentes e fale com o prestador pelo WhatsApp.
          </p>
          <div class="hero-actions">
            <a routerLink="/solicitar" class="btn btn-primary">Iniciar Solicitação</a>
            <a routerLink="/catalogo" class="btn btn-outline">Explorar Catálogo</a>
          </div>
        </div>

        <div class="hero-card card">
          <h3>Como funciona em 4 passos</h3>
          <ol class="steps-list">
            <li>
              <strong>1. Escolha o serviço</strong>
              <span>Navegue pelo catálogo público por categoria ou busca direta.</span>
            </li>
            <li>
              <strong>2. Preencha o questionário</strong>
              <span>Informe detalhes, urgência, horário e anexe fotos do problema.</span>
            </li>
            <li>
              <strong>3. Receba seu orçamento</strong>
              <span>Analise valor, prazo estimado e confirme pela plataforma ou WhatsApp.</span>
            </li>
            <li>
              <strong>4. Acompanhe o status</strong>
              <span>Visualize cada etapa com histórico completo em tempo real.</span>
            </li>
          </ol>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>Principais Categorias</h2>
            <p>Especialidades disponíveis para atendimento residencial e corporativo.</p>
          </div>
          <a routerLink="/catalogo" class="btn btn-outline btn-sm">Ver todos os serviços</a>
        </div>

        @if (categorias().length === 0) {
          <div class="card">
            <p class="muted">Conecte a API para carregar as categorias do catálogo ou acesse o Catálogo.</p>
          </div>
        } @else {
          <div class="grid-3">
            @for (cat of categorias(); track cat.id) {
              <a [routerLink]="['/catalogo']" [queryParams]="{ categoriaId: cat.id }" class="card cat-card">
                <span class="badge">{{ cat.totalServicos }} serviço(s)</span>
                <h3>{{ cat.nome }}</h3>
                <p>{{ cat.descricao }}</p>
              </a>
            }
          </div>
        }
      </div>
    </section>

    <section class="section alt-bg">
      <div class="container">
        <h2>Por que usar a ServiçoJá?</h2>
        <div class="grid-3 benefits">
          <div class="card">
            <h3>Transparência de Valores</h3>
            <p>Orçamentos detalhados com descrição, prazo estimado e validade antes da confirmação.</p>
          </div>
          <div class="card">
            <h3>Questionário Inteligente</h3>
            <p>Perguntas específicas por categoria para agilizar o diagnóstico do profissional.</p>
          </div>
          <div class="card">
            <h3>Integração com WhatsApp</h3>
            <p>Encaminhe os dados da solicitação com um clique e mantenha tudo registrado na plataforma.</p>
          </div>
        </div>
      </div>
    </section>

    <footer class="footer">
      <div class="container footer-inner">
        <div>
          <strong>ServiçoJá</strong>
          <p>Centralizando a comunicação entre clientes e prestadores de serviços.</p>
        </div>
        <div class="footer-contact">
          <span>Contato: atendimento&#64;servicoja.com.br</span>
          <span>WhatsApp: (11) 99999-0000</span>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .hero {
      padding: 3.2rem 0 2.5rem;
      background: linear-gradient(180deg, var(--hero-start) 0%, var(--bg) 100%);
    }
    .hero-grid {
      display: grid;
      grid-template-columns: 1.25fr 0.95fr;
      gap: 2rem;
      align-items: center;
    }
    h1 {
      font-size: 2.35rem;
      line-height: 1.18;
      margin: 0.9rem 0 1rem;
      font-weight: 800;
    }
    .hero-desc {
      color: var(--text-muted);
      font-size: 1.05rem;
      margin-bottom: 1.6rem;
    }
    .hero-actions {
      display: flex;
      gap: 0.85rem;
      flex-wrap: wrap;
    }
    .steps-list {
      list-style: none;
      padding: 0;
      margin: 1rem 0 0;
      display: flex;
      flex-direction: column;
      gap: 0.9rem;
      li {
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
        padding-left: 0.75rem;
        border-left: 3px solid var(--primary);
        span { font-size: 0.88rem; color: var(--text-muted); }
      }
    }
    .section { padding: 2.5rem 0; }
    .alt-bg { background: var(--surface); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 1rem;
      margin-bottom: 1.4rem;
      h2 { margin: 0 0 0.25rem; }
      p { margin: 0; color: var(--text-muted); }
    }
    .cat-card {
      transition: transform 0.16s, border-color 0.16s;
      &:hover { transform: translateY(-3px); border-color: var(--primary); }
      h3 { margin: 0.65rem 0 0.35rem; }
      p { margin: 0; color: var(--text-muted); font-size: 0.9rem; }
    }
    .benefits { margin-top: 1.2rem; }
    .muted { color: var(--text-muted); }
    .footer {
      padding: 2rem 0;
      color: var(--text-muted);
      font-size: 0.88rem;
    }
    .footer-inner {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
      p { margin: 0.25rem 0 0; }
    }
    .footer-contact {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    @media (max-width: 860px) {
      .hero-grid { grid-template-columns: 1fr; }
      h1 { font-size: 1.85rem; }
    }
  `]
})
export class HomeComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly categorias = signal<Categoria[]>([]);

  ngOnInit() {
    this.api.listarCategorias().subscribe({
      next: (lista) => this.categorias.set(lista),
      error: () => {}
    });
  }
}
