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
              <input type="text" name="regiaoAtendimento" [(ngModel)]="regiaoAtendimento" placeholder="Ex: Brotas - Salvador/BA" />
            </div>
            <div class="form-group">
              <label>Descrição profissional</label>
              <textarea name="descricaoProfissional" [(ngModel)]="descricaoProfissional" rows="2"></textarea>
            </div>
          }

          <div class="lgpd-check">
            <div class="checkbox-label">
              <input
                id="lgpd-checkbox"
                type="checkbox"
                name="lgpd"
                [checked]="lgpdAceito()"
                (click)="aoClicarLgpd($event)"
              />
              <span>
                <label for="lgpd-checkbox">Li e aceito os </label>
                <button type="button" class="link-inline" (click)="abrirModalLgpd($event)">
                  Termos de Privacidade e LGPD
                </button>
                <strong class="req">*</strong>
              </span>
            </div>
          </div>

          <button class="btn btn-primary full" type="submit" [disabled]="carregando() || !lgpdAceito()">
            {{ carregando() ? 'Cadastrando...' : 'Finalizar Cadastro' }}
          </button>
        </form>

        <p class="footer-link">
          Já possui conta? <a routerLink="/login">Faça login</a>
        </p>
      </div>
    </div>

    @if (mostrarModalLgpd()) {
      <div class="terms-overlay"></div>
      <div class="terms-panel" (click)="$event.stopPropagation()">
        <div class="terms-header">
          <div>
            <h2>Termos de Privacidade e LGPD</h2>
            <p class="terms-subtitle">Lei Geral de Proteção de Dados Pessoais — Lei nº 13.709/2018</p>
          </div>
          <button type="button" class="terms-close" aria-label="Fechar" (click)="recusarLgpd()">✕</button>
        </div>

        <div class="terms-body">
          <h4>1. Dados Coletados</h4>
          <p>
            Coletamos nome completo, e-mail, telefone/WhatsApp, endereço e informações técnicas fornecidas
            no questionário de solicitação de serviços (incluindo fotos/vídeos enviados opcionalmente).
          </p>

          <h4>2. Finalidade do Tratamento</h4>
          <p>
            Seus dados são utilizados exclusivamente para: autenticação na plataforma, conexão entre clientes
            e prestadores de serviços, elaboração de orçamentos, comunicação via WhatsApp e acompanhamento
            do histórico de solicitações.
          </p>

          <h4>3. Armazenamento e Segurança</h4>
          <p>
            As senhas são armazenadas com criptografia irreversível (hash seguro) e o acesso às funcionalidades
            privadas é protegido por autenticação JWT. Seus dados pessoais não são comercializados com terceiros.
          </p>

          <h4>4. Direitos do Titular</h4>
          <p>
            Você pode solicitar a qualquer momento a confirmação de tratamento, acesso, correção ou exclusão
            dos seus dados pessoais pelos canais de contato da plataforma ServiçoJá.
          </p>
        </div>

        <div class="terms-actions">
          <button type="button" class="btn btn-danger" (click)="recusarLgpd()">Não aceitar</button>
          <button type="button" class="btn btn-primary" (click)="aceitarLgpd()">Aceitar termos</button>
        </div>
      </div>
    }
  `,
  styles: [`
    .auth-wrap { padding: 2.5rem 1rem; display: flex; justify-content: center; }
    .auth-card { width: 100%; max-width: 480px; }
    h1 { margin: 0 0 0.35rem; font-size: 1.55rem; }
    .subtitle { margin: 0 0 1.4rem; color: var(--text-muted); font-size: 0.92rem; }
    .full { width: 100%; }
    .lgpd-check {
      margin: 0.85rem 0 1.1rem;
      padding: 0.7rem 0.85rem;
      border: 1px solid var(--border);
      border-radius: 9px;
      background: var(--bg);
    }
    .checkbox-label {
      display: flex;
      align-items: flex-start;
      gap: 0.6rem;
      font-size: 0.86rem;
      cursor: pointer;
      input[type="checkbox"] {
        margin-top: 0.18rem;
        width: 16px;
        height: 16px;
        cursor: pointer;
        accent-color: var(--primary);
      }
    }
    .link-inline {
      background: none;
      border: none;
      padding: 0;
      color: var(--primary-text);
      font-weight: 600;
      font-size: inherit;
      font-family: inherit;
      text-decoration: underline;
      cursor: pointer;
    }
    .req { color: var(--danger); margin-left: 0.15rem; }
    .terms-overlay {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.72);
      z-index: 9998;
    }
    .terms-panel {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: min(540px, calc(100vw - 2rem));
      max-height: 85vh;
      display: flex;
      flex-direction: column;
      background: var(--surface);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.45);
      padding: 1.4rem;
      z-index: 9999;
      h2 { margin: 0 0 0.2rem; font-size: 1.35rem; }
    }
    .terms-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
    }
    .terms-close {
      background: none;
      border: 1px solid var(--border);
      color: var(--text-muted);
      border-radius: 7px;
      width: 30px;
      height: 30px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      &:hover { color: var(--text); border-color: var(--primary); }
    }
    .terms-subtitle {
      margin: 0 0 1rem;
      font-size: 0.85rem;
      color: var(--text-muted);
    }
    .terms-body {
      overflow-y: auto;
      padding: 0.9rem 1rem;
      border-radius: 9px;
      border: 1px solid var(--border);
      background: var(--bg);
      font-size: 0.88rem;
      h4 { margin: 0.85rem 0 0.25rem; color: var(--text); &:first-child { margin-top: 0; } }
      p { margin: 0; color: var(--text-muted); line-height: 1.5; }
    }
    .terms-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.7rem;
      margin-top: 1.15rem;
      flex-wrap: wrap;
    }
    .footer-link {
      margin: 1.2rem 0 0;
      text-align: center;
      font-size: 0.9rem;
      a { color: var(--primary-text); font-weight: 600; }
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

  readonly lgpdAceito = signal(false);
  readonly mostrarModalLgpd = signal(false);
  readonly carregando = signal(false);
  readonly erro = signal<string | null>(null);

  aoClicarLgpd(event: Event) {
    event.stopPropagation();
    if (!this.lgpdAceito()) {
      event.preventDefault();
      this.mostrarModalLgpd.set(true);
    } else {
      this.lgpdAceito.set(false);
    }
  }

  abrirModalLgpd(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.mostrarModalLgpd.set(true);
  }

  aceitarLgpd() {
    this.lgpdAceito.set(true);
    this.mostrarModalLgpd.set(false);
    this.erro.set(null);
  }

  recusarLgpd() {
    this.lgpdAceito.set(false);
    this.mostrarModalLgpd.set(false);
  }

  cadastrar() {
    this.erro.set(null);
    if (!this.lgpdAceito()) {
      this.erro.set('Você precisa ler e aceitar os Termos de Privacidade e LGPD para criar uma conta.');
      this.mostrarModalLgpd.set(true);
      return;
    }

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
