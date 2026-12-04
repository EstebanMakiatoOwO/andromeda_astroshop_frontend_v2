import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../../../core/services/theme.service';

interface Step { n: number; label: string; short: string; }

@Component({
  selector: 'app-checkout-bar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './checkout-bar.component.html',
})
export class CheckoutBarComponent {
  protected readonly theme = inject(ThemeService);
  step = input<number | null>(null);

  protected readonly steps: Step[] = [
    { n: 1, label: 'Carrito',             short: 'Carrito' },
    { n: 2, label: 'Envío',               short: 'Envío' },
    { n: 3, label: 'Pago · Mercado Pago', short: 'Pago' },
    { n: 4, label: 'Confirmación',        short: 'Confirmación' },
  ];

  protected stateOf(n: number): 'done' | 'active' | 'next' {
    const s = this.step();
    if (s === null) return 'next';
    return n < s ? 'done' : n === s ? 'active' : 'next';
  }
}
