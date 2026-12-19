import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly storageKey = 'servicoja_theme';
  readonly isDark = signal<boolean>(this.carregarTemaInicial());

  constructor() {
    this.aplicarTema(this.isDark());
  }

  toggle() {
    const proximo = !this.isDark();
    this.isDark.set(proximo);
    this.aplicarTema(proximo);
    try {
      localStorage.setItem(this.storageKey, proximo ? 'dark' : 'light');
    } catch {
      // Ignora erro caso localStorage não esteja disponível
    }
  }

  private carregarTemaInicial(): boolean {
    try {
      const salvo = localStorage.getItem(this.storageKey);
      if (salvo === 'dark') return true;
      if (salvo === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  }

  private aplicarTema(dark: boolean) {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }
}
