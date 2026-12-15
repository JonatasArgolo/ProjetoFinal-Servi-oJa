import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TipoUsuario } from '../../core/models/api.models';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container auth-wrap">
      <div class="card auth-card">
        <h1>Criar Conta</h1>
        <p class="subtitle">Cadastre-se para abrir solicitações ou atuar como prestador.</p>

        @if (erro()) {
          <div class="alert alert-error">{{ erro() }}</div>
        }

        <form (ngSubmit)="cadastrar()">
          <div class="form-group">
            <label>Nome completo</label>
            <input type="text" name="nome" [(ngModel)]="nome" required />
          </div>

          <div class="form-group">
            <label>E-mail</label>
            <input type="email" name="email" [(ngModel)]="email" required />
          </div>

          <div class="form-group">
            <label>Senha (mínimo 6 caracteres)</label>
            <input type="password" name="senha" [(ngModel)]="senha" required minlength="6" />
          </div>

          <div class="form-group">
            <label>Telefone / WhatsApp</label>
            <input type="text" name="telefone" [(ngModel)]="telefone" required placeholder="5511999999999" />
          </div>

          <div class="form-group">
            <label>Endereço</label>
            <input type="text" name="endereco" [(ngModel)]="endereco" placeholder="Rua, número, bairro e cidade" />
          </div>

          <div class="form-group">
            <label>Tipo de conta</label>
            <select name="tipoUsuario" [(ngModel)]="tipoUsuario">
              <option [ngValue]="TipoUsuario.Cliente">Cliente (solicitar serviços)</option>
              <option [ngValue]="TipoUsuario.Prestador">Prestador de Serviços</option>
            </select>
          </div>

          @if (tipoUsuario === TipoUsuario.Prestador) {
            <div class="form-group">
              <label>Especialidade</label>
              <input type="text" name="especialidade" [(ngModel)]="especialidade" placeholder="Ex: Elétrica e Manutenção" />
            </div>
            <div class="form-group">
              <label>Região de atendimento</label>
              <input type="text" name="regiaoAtendimento" [(ngModel)]="regiaoAtendimento" placeholder="Ex: São Paulo - Zona Sul" />
            </div>
            <div class="form-group">
              <label>Descrição profissional</label>
              <textarea name="descricaoProfissional" [(ngModel)]="descricaoProfissional" rows="2"></textarea>
            </div>
          }

          <button class="btn btn-primary full" type="submit" [disabled]="carregando()">
            {{ carregando() ? 'Cadastrando...' : 'Finalizar Cadastro' }}
          </button>
        </form>

        <p class="footer-link">
          Já possui conta? <a routerLink="/login">Faça login</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrap { padding: 2.5rem 1rem; display: flex; justify-content: center; }
    .auth-card { width: 100%; max-width: 480px; }
    h1 { margin: 0 0 0.35rem; font-size: 1.55rem; }
    .subtitle { margin: 0 0 1.4rem; color: var(--text-muted); font-size: 0.92rem; }
    .full { width: 100%; }
    .footer-link {
      margin: 1.2rem 0 0;
      text-align: center;
      font-size: 0.9rem;
      a { color: var(--primary); font-weight: 600; }
    }
  `]
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly TipoUsuario = TipoUsuario;

  nome = '';
  email = '';
  senha = '';
  telefone = '';
  endereco = '';
  tipoUsuario = TipoUsuario.Cliente;
  especialidade = '';
  regiaoAtendimento = '';
  descricaoProfissional = '';

  readonly carregando = signal(false);
  readonly erro = signal<string | null>(null);

  cadastrar() {
    this.erro.set(null);
    this.carregando.set(true);
    this.auth.registrar({
      nome: this.nome,
      email: this.email,
      senha: this.senha,
      telefone: this.telefone,
      endereco: this.endereco,
      tipoUsuario: this.tipoUsuario,
      especialidade: this.especialidade,
      regiaoAtendimento: this.regiaoAtendimento,
      descricaoProfissional: this.descricaoProfissional
    }).subscribe({
      next: () => {
        this.carregando.set(false);
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.carregando.set(false);
        this.erro.set(err?.error?.erro ?? 'Erro ao criar conta. Verifique os dados.');
      }
    });
  }
}
