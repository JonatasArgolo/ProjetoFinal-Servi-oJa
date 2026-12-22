import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, TipoUsuario, Usuario } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'servicoja_token';
  private readonly userKey = 'servicoja_user';

  private readonly _user = signal<Usuario | null>(this.carregarUsuarioSalvo());
  readonly currentUser = this._user.asReadonly();
  readonly isAuthenticated = computed(() => !!this._user() && !!this.getToken());
  readonly isAdmin = computed(() => this._user()?.tipoUsuario === TipoUsuario.Admin);
  readonly isPrestador = computed(() => this._user()?.tipoUsuario === TipoUsuario.Prestador);
  readonly canManage = computed(() => this.isAdmin() || this.isPrestador());

  constructor(private http: HttpClient, private router: Router) {}

  login(email: string, senha: string) {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/login`, { email, senha })
      .pipe(tap((res) => this.salvarSessao(res)));
  }

  registrar(payload: {
    nome: string;
    email: string;
    senha: string;
    telefone: string;
    endereco?: string;
    tipoUsuario: TipoUsuario;
    especialidade?: string;
    descricaoProfissional?: string;
    regiaoAtendimento?: string;
  }) {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/registrar`, payload)
      .pipe(tap((res) => this.salvarSessao(res)));
  }

  logout() {
    sessionStorage.removeItem(this.tokenKey);
    sessionStorage.removeItem(this.userKey);
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this._user.set(null);
    this.router.navigate(['/']);
  }

  getToken(): string | null {
    return sessionStorage.getItem(this.tokenKey);
  }

  private salvarSessao(res: AuthResponse) {
    sessionStorage.setItem(this.tokenKey, res.token);
    sessionStorage.setItem(this.userKey, JSON.stringify(res.usuario));
    this._user.set(res.usuario);
  }

  private carregarUsuarioSalvo(): Usuario | null {
    try {
      // Remove sessão antiga salva em localStorage para evitar login persistido após fechar o navegador
      localStorage.removeItem(this.tokenKey);
      localStorage.removeItem(this.userKey);

      const raw = sessionStorage.getItem(this.userKey);
      return raw ? (JSON.parse(raw) as Usuario) : null;
    } catch {
      return null;
    }
  }
}
