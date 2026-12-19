import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ApiService } from '../../../core/services/api.service';
import { ThemeService } from '../../../core/services/theme.service';
import { Notificacao } from '../../../core/models/api.models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="navbar">
      <div class="container nav-inner">
        <a routerLink="/" class="brand">
          <span class="brand-dot"></span>
          <span>ServiçoJá</span>
        </a>

        <nav class="nav-links" [class.open]="menuAberto()">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="menuAberto.set(false)">Início</a>
          <a routerLink="/catalogo" routerLinkActive="active" (click)="menuAberto.set(false)">Catálogo</a>
          <a routerLink="/solicitar" routerLinkActive="active" (click)="menuAberto.set(false)">Solicitar Serviço</a>

          @if (auth.isAuthenticated()) {
            <a routerLink="/minhas-solicitacoes" routerLinkActive="active" (click)="menuAberto.set(false)">Minhas Solicitações</a>
            @if (auth.canManage()) {
              <a routerLink="/admin" routerLinkActive="active" (click)="menuAberto.set(false)">Painel Gestão</a>
            }
          }
        </nav>

        <div class="nav-actions">
          <button
            class="btn btn-outline btn-sm"
            type="button"
            (click)="theme.toggle()"
            [attr.aria-label]="theme.isDark() ? 'Ativar modo claro' : 'Ativar modo escuro'"
            [title]="theme.isDark() ? 'Modo claro' : 'Modo escuro'"
          >
            {{ theme.isDark() ? '☀️' : '🌙' }}
          </button>

          @if (auth.isAuthenticated()) {
            <div class="notif-wrapper">
              <button class="btn btn-outline btn-sm" type="button" (click)="alternarNotificacoes()">
                🔔
                @if (naoLidas() > 0) {
                  <span class="notif-count">{{ naoLidas() }}</span>
                }
              </button>

              @if (mostrarNotif()) {
                <div class="notif-dropdown card">
                  <div class="notif-header">
                    <strong>Notificações</strong>
                    @if (naoLidas() > 0) {
                      <button type="button" class="link-btn" (click)="lerTodas()">Marcar todas</button>
                    }
                  </div>
                  @if (notificacoes().length === 0) {
                    <p class="empty-notif">Nenhuma notificação por enquanto.</p>
                  } @else {
                    <ul class="notif-list">
                      @for (n of notificacoes(); track n.id) {
                        <li [class.unread]="!n.lida" (click)="marcarLida(n)">
                          <div class="notif-title">{{ n.titulo }}</div>
                          <div class="notif-msg">{{ n.mensagem }}</div>
                        </li>
                      }
                    </ul>
                  }
                </div>
              }
            </div>

            <span class="user-pill" title="{{ auth.currentUser()?.tipoUsuarioNome }}">
              {{ auth.currentUser()?.nome?.split(' ')?.[0] }}
              <small>({{ auth.currentUser()?.tipoUsuarioNome }})</small>
            </span>
            <button class="btn btn-outline btn-sm" type="button" (click)="auth.logout()">Sair</button>
          } @else {
            <a routerLink="/login" class="btn btn-outline btn-sm">Entrar</a>
            <a routerLink="/cadastro" class="btn btn-primary btn-sm">Criar conta</a>
          }

          <button class="menu-toggle" type="button" (click)="menuAberto.set(!menuAberto())" aria-label="Menu">
            ☰
          </button>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .navbar {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 40;
    }
    .nav-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-height: 64px;
      gap: 1rem;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      font-weight: 800;
      font-size: 1.2rem;
      color: var(--text);
    }
    .brand-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary), var(--accent));
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 1.1rem;
      a {
        font-size: 0.92rem;
        font-weight: 500;
        color: var(--text-muted);
        padding: 0.35rem 0.5rem;
        border-radius: 7px;
        transition: color 0.15s, background 0.15s;
        &:hover, &.active {
          color: var(--primary);
          background: var(--surface-alt);
        }
      }
    }
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 0.65rem;
    }
    .user-pill {
      font-size: 0.86rem;
      font-weight: 600;
      color: var(--text);
      small { color: var(--text-muted); font-weight: 500; }
    }
    .notif-wrapper { position: relative; }
    .notif-count {
      background: var(--danger);
      color: #fff;
      font-size: 0.7rem;
      padding: 0.1rem 0.4rem;
      border-radius: 999px;
    }
    .notif-dropdown {
      position: absolute;
      right: 0;
      top: calc(100% + 8px);
      width: 310px;
      max-height: 360px;
      overflow-y: auto;
      padding: 0.9rem;
      z-index: 50;
    }
    .notif-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.6rem;
    }
    .link-btn {
      background: none;
      border: none;
      color: var(--primary);
      cursor: pointer;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .notif-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      li {
        padding: 0.55rem;
        border-radius: 8px;
        border: 1px solid var(--border);
        cursor: pointer;
        font-size: 0.82rem;
        &.unread {
          background: var(--surface-alt);
          border-color: var(--primary-soft);
        }
      }
    }
    .notif-title { font-weight: 700; margin-bottom: 0.15rem; }
    .notif-msg { color: var(--text-muted); }
    .empty-notif { color: var(--text-muted); font-size: 0.85rem; margin: 0.5rem 0; }
    .menu-toggle {
      display: none;
      background: none;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 0.4rem 0.65rem;
      cursor: pointer;
      font-size: 1rem;
    }
    @media (max-width: 860px) {
      .menu-toggle {
        display: inline-flex;
        color: var(--text);
      }
      .user-pill { display: none; }
      .nav-links {
        display: none;
        position: absolute;
        left: 0;
        right: 0;
        top: 64px;
        background: var(--surface);
        flex-direction: column;
        align-items: stretch;
        padding: 1rem 1.25rem;
        border-bottom: 1px solid var(--border);
        &.open { display: flex; }
      }
    }
  `]
})
export class NavbarComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  private readonly api = inject(ApiService);

  readonly menuAberto = signal(false);
  readonly mostrarNotif = signal(false);
  readonly notificacoes = signal<Notificacao[]>([]);
  readonly naoLidas = computed(() => this.notificacoes().filter((n) => !n.lida).length);

  ngOnInit() {
    if (this.auth.isAuthenticated()) {
      this.carregarNotificacoes();
    }
  }

  alternarNotificacoes() {
    const proximo = !this.mostrarNotif();
    this.mostrarNotif.set(proximo);
    if (proximo) {
      this.carregarNotificacoes();
    }
  }

  carregarNotificacoes() {
    this.api.listarNotificacoes().subscribe({
      next: (lista) => this.notificacoes.set(lista),
      error: () => {}
    });
  }

  marcarLida(n: Notificacao) {
    if (n.lida) return;
    this.api.marcarNotificacaoLida(n.id).subscribe({
      next: (atualizada) => {
        this.notificacoes.update((lista) => lista.map((item) => (item.id === n.id ? atualizada : item)));
      }
    });
  }

  lerTodas() {
    this.api.marcarTodasLidas().subscribe({
      next: () => {
        this.notificacoes.update((lista) => lista.map((item) => ({ ...item, lida: true })));
      }
    });
  }
}
