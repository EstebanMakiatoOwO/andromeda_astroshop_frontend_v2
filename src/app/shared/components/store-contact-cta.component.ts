import { Component, computed, input } from '@angular/core';

/** WhatsApp de la tienda (el mismo del catálogo, checkout y login). */
const STORE_WHATSAPP = '525512672026';

/** "¿No ves lo que buscas? Contáctanos" → WhatsApp de la tienda. */
@Component({
  selector: 'app-store-contact-cta',
  standalone: true,
  template: `
    <div class="cta-box rounded-2xl border p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="flex items-start gap-3">
        <span class="icon shrink-0 w-11 h-11 rounded-full flex items-center justify-center text-xl" aria-hidden="true">💬</span>
        <div class="flex flex-col gap-1">
          <h3 class="text-base md:text-lg font-bold text-ink-1">¿No ves lo que buscas? Contáctanos</h3>
          <p class="text-sm text-ink-2 leading-relaxed max-w-md">
            Manejamos más de 100 marcas y conseguimos equipo sobre pedido.
            Escríbenos por WhatsApp y te ayudamos a encontrarlo.
          </p>
        </div>
      </div>
      <a [href]="href()" target="_blank" rel="noopener"
         class="wa shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.9-9.89a9.83 9.83 0 0 1 7 2.9 9.83 9.83 0 0 1 2.89 7c0 5.45-4.44 9.88-9.9 9.88m8.42-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.94L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41"/>
        </svg>
        Escríbenos por WhatsApp
      </a>
    </div>
  `,
  styles: [`
    .cta-box {
      border-color: color-mix(in oklch, var(--color-accent) 30%, var(--color-line));
      background: color-mix(in oklch, var(--color-accent) 8%, var(--color-surface-2));
    }
    .icon { background: color-mix(in oklch, var(--color-accent) 18%, transparent); }
    .wa { background: #1fa855; box-shadow: 0 8px 20px -8px rgb(31 168 85 / .6); transition: transform .2s ease, background .2s ease; }
    .wa:hover { background: #1a9149; transform: translateY(-1px); }
  `],
})
export class StoreContactCtaComponent {
  /** Lo que la persona buscó, para incluirlo en el mensaje. */
  query = input<string | null | undefined>(null);

  protected readonly href = computed(() => {
    const q = this.query()?.trim();
    const msg = q
      ? `Hola, busco "${q}" y no lo encontré en la tienda. ¿Me pueden ayudar?`
      : 'Hola, no encontré lo que busco en la tienda. ¿Me pueden ayudar?';
    return `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(msg)}`;
  });
}
