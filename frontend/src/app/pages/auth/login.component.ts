import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container auth-wrap">
      <div class="card auth-card">
        <h1>Entrar na Plataforma</h1>
        <p class="subtitle">Acesse sua conta para solicitar serviços e acompanhar orçamentos.</p>

        @if (erro()) {
          <div class="alert alert-error">{{ erro() }}</div>
        }

        <form (ngSubmit)="entrar()">
          <div class="form-group">
            <label for="email">E-mail</label>
            <input id="email" type="email" name="email" [(ngModel)]="email" required placeholder="seu@email.com" />
          </div>

          <div class="form-group">
            <label for="senha">Senha</label>
            <input id="senha" type="password" name="senha" [(ngModel)]="senha" required placeholder="••••••" />
          </div>

          <button class="btn btn-primary full" type="submit" [disabled]="carregando()">
            {{ carregando() ? 'Autenticando...' : 'Entrar' }}
          </button>
        </form>

        <div class="demo-box">
          <strong>Contas de demonstração (MVP):</strong>
          <div class="demo-btns">
            <button type="button" class="btn btn-outline btn-sm" (click)="preencher('cliente@teste.com', 'Cliente@123')">Cliente</button>
            <button type="button" class="btn btn-outline btn-sm" (click)="preencher('carlos@prestador.com', 'Prestador@123')">Prestador</button>
            <button type="button" class="btn btn-outline btn-sm" (click)="preencher('admin@servicos.com', 'Admin@123')">Admin</button>
          </div>
        </div>

        <p class="footer-link">
          Ainda não tem conta? <a routerLink="/cadastro">Cadastre-se gratuitamente</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrap {
      padding: 3rem 1rem;
      display: flex;
      justify-content: center;
    }
    .auth-card { width: 100%; max-width: 430px; }
    h1 { margin: 0 0 0.35rem; font-size: 1.55rem; }
    .subtitle { margin: 0 0 1.4rem; color: var(--text-muted); font-size: 0.92rem; }
    .full { width: 100%; margin-top: 0.35rem; }
    .demo-box {
      margin-top: 1.4rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border);
      font-size: 0.85rem;
    }
    .demo-btns {
      display: flex;
      gap: 0.5rem;
      margin-top: 0.5rem;
      flex-wrap: wrap;
    }
    .footer-link {
      margin: 1.2rem 0 0;
      text-align: center;
      font-size: 0.9rem;
      a { color: var(--primary); font-weight: 600; }
    }
  `]
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  email = '';
  senha = '';
  readonly carregando = signal(false);
  readonly erro = signal<string | null>(null);

  preencher(email: string, senha: string) {
    this.email = email;
    this.senha = senha;
  }

  entrar() {
    this.erro.set(null);
    this.carregando.set(true);
    this.auth.login(this.email, this.senha).subscribe({
      next: () => {
        this.carregando.set(false);
        this.router.navigate([this.auth.canManage() ? '/admin' : '/minhas-solicitacoes']);
      },
      error: (err) => {
        this.carregando.set(false);
        this.erro.set(err?.error?.erro ?? 'Não foi possível fazer login.');
      }
    });
  }
}
