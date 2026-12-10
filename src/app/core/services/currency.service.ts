import { Injectable, signal, computed } from '@angular/core';

export type Currency = 'MXN' | 'USD';

const STORAGE_KEY = 'astroshop_currency';

/** Precios en dólares desactivados por ahora: todo se muestra en MXN y el botón
 *  del navbar se oculta. Poner en true para volver a ofrecer USD. */
export const USD_ENABLED = false;

@Injectable({ providedIn: 'root' })
export class CurrencyService {
  // Con USD apagado se ignora lo guardado: quien había elegido dólares no se queda atorado.
  private readonly _currency = signal<Currency>(
    USD_ENABLED ? ((localStorage.getItem(STORAGE_KEY) as Currency) ?? 'MXN') : 'MXN'
  );

  readonly currency   = this._currency.asReadonly();
  readonly isMxn      = computed(() => this._currency() === 'MXN');
  readonly usdEnabled = USD_ENABLED;

  toggle(): void {
    if (!USD_ENABLED) return;
    const next: Currency = this._currency() === 'MXN' ? 'USD' : 'MXN';
    this._currency.set(next);
    localStorage.setItem(STORAGE_KEY, next);
  }

  format(priceMxn: number, priceUsd: number): string {
    if (this._currency() === 'USD') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency', currency: 'USD', maximumFractionDigits: 2,
      }).format(priceUsd) + ' USD';
    }
    return new Intl.NumberFormat('es-MX', {
      style: 'currency', currency: 'MXN', minimumFractionDigits: 2, maximumFractionDigits: 2,
    }).format(priceMxn) + ' MXN';
  }
}
