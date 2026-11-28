import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';

type Theme = 'light' | 'dark';
const STORAGE_KEY = 'finintel-theme';

@Injectable({providedIn:'root'})
export class ThemeService {
  private document = inject(DOCUMENT);
  private current = signal<Theme>('light');
  readonly isDark = computed(() => this.current() === 'dark');

  initialize() {
    let saved: string | null = null;
    try { saved = this.document.defaultView?.localStorage.getItem(STORAGE_KEY) ?? null; }
    catch { /* Theme selection also works when browser storage is unavailable. */ }
    const theme = saved === 'light' || saved === 'dark' ? saved
      : this.document.defaultView?.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    this.apply(theme);
  }

  toggle() {
    const theme = this.isDark() ? 'light' : 'dark';
    this.apply(theme);
    try { this.document.defaultView?.localStorage.setItem(STORAGE_KEY, theme); }
    catch { /* Keep the active theme even if it cannot be persisted. */ }
  }

  private apply(theme: Theme) {
    this.current.set(theme);
    this.document.documentElement.dataset['theme'] = theme;
    this.document.documentElement.style.colorScheme = theme;
  }
}
