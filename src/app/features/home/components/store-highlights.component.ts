import { Component } from '@angular/core';

/** Franja de confianza bajo el banner: envío, pago, garantía y puntos. */
@Component({
  selector: 'app-store-highlights',
  standalone: true,
  templateUrl: './store-highlights.component.html',
})
export class StoreHighlightsComponent {
  protected readonly items = [
    { icon: 'truck',  title: 'Envío y seguro gratis',   text: 'Ya incluidos en todos los precios' },
    { icon: 'lock',   title: 'Pago seguro',             text: 'Con MercadoPago' },
    { icon: 'shield', title: 'Garantía de fábrica',     text: 'Solo marcas oficiales' },
    { icon: 'star',   title: 'Gana puntos',             text: 'Canjéalos en tus próximas compras' },
  ] as const;
}
