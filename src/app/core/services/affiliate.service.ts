import { Injectable } from '@angular/core';

const STORAGE_KEY = 'astroshop_affiliate';
const TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 días
// Igual que AffiliateRegistry::CODE_PATTERN en el backend
const CODE_PATTERN = /^[a-z0-9][a-z0-9_-]{1,39}$/;

interface StoredAffiliate {
  code: string;
  expiresAt: number;
}

/**
 * Links de afiliado: cualquier página con ?from=codigo (ej. /productos/x?from=miguel).
 * El código se recuerda 30 días en este navegador (gana el último link usado) y se manda
 * al crear el pago; el backend solo lo acepta si el afiliado está dado de alta y activo.
 */
@Injectable({ providedIn: 'root' })
export class AffiliateService {
  /** Lee ?from= de la URL con la que se abrió la tienda. */
  captureFromUrl(search: string = window.location.search): void {
    const raw = new URLSearchParams(search).get('from');
    const code = (raw ?? '').trim().toLowerCase();
    if (!CODE_PATTERN.test(code)) return;
    const value: StoredAffiliate = { code, expiresAt: Date.now() + TTL_MS };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      // modo privado / almacenamiento bloqueado: simplemente no se atribuye
    }
  }

  /** Código vigente o null. */
  currentCode(): string | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const stored = JSON.parse(raw) as Partial<StoredAffiliate>;
      if (typeof stored.code !== 'string' || typeof stored.expiresAt !== 'number' || stored.expiresAt < Date.now()) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return CODE_PATTERN.test(stored.code) ? stored.code : null;
    } catch {
      return null;
    }
  }
}
