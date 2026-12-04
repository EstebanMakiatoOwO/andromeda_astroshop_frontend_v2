import { Injectable, computed, effect, signal } from '@angular/core';

type Theme = 'dark' | 'light';

// v2: the old key was written on every visit, so it kept dark for anyone who had seen the
// previous dark default. Now the default is light and only an explicit toggle is stored.
const STORAGE_KEY = 'astroshop_theme_v2';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly _theme = signal<Theme>(this.loadTheme());

  readonly theme = this._theme.asReadonly();
  readonly isDark = computed(() => this._theme() === 'dark');

  constructor() {
    effect(() => {
      const theme = this._theme();
      document.documentElement.classList.toggle('light', theme === 'light');
    });
  }

  toggle(): void {
    this._theme.update(t => (t === 'dark' ? 'light' : 'dark'));
    try { localStorage.setItem(STORAGE_KEY, this._theme()); } catch { /* sin storage: solo esta visita */ }
  }

  private loadTheme(): Theme {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  }
}
