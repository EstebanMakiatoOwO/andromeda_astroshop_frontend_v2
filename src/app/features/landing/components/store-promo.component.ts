import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { StoreConfigService } from '../../../core/services/store-config.service';
import { PublicProductsService } from '../../../core/services/public-products.service';
import { CurrencyService } from '../../../core/services/currency.service';
import { PublicProduct } from '../../../core/models/public-product.model';
import { AssetUrlPipe } from '../../../shared/pipes/asset-url.pipe';
import { RevealDirective } from '../../../shared/directives/reveal.directive';

/** Banda llamativa del landing que anuncia la tienda. Solo se pinta con el ecommerce activo. */
@Component({
  selector: 'app-store-promo',
  standalone: true,
  imports: [RouterLink, AssetUrlPipe, RevealDirective],
  template: `
    <!-- Se pinta mientras /v1/config carga (caso normal: tienda activa) y solo se quita si
         llega apagado: al ser lo primero de la página, aparecer tarde empujaría todo (CLS). -->
    @if (!storeConfig.loaded() || storeConfig.ecommerceEnabled()) {
      <section class="promo relative overflow-hidden border-y border-line">
        <!-- Brillos de fondo -->
        <div class="glow glow-a" aria-hidden="true"></div>
        <div class="glow glow-b" aria-hidden="true"></div>

        <div class="relative max-w-5xl mx-auto px-4 md:px-8 py-14 md:py-20
                    grid grid-cols-1 md:grid-cols-[1.15fr_1fr] gap-10 items-center">

          <!-- Texto -->
          <div appReveal class="flex flex-col gap-5 items-start">
            <span class="badge inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold tracking-widest uppercase text-white">
              <span class="dot" aria-hidden="true"></span> ¡Nuevo!
            </span>

            <h2 class="text-3xl md:text-5xl font-extrabold leading-[1.05] text-white">
              La tienda<br />
              <span class="headline-accent">ya llegó</span> 🚀
            </h2>

            <p class="text-sm md:text-base leading-relaxed max-w-md" style="color:oklch(0.85 0.03 285)">
              Telescopios, cámaras, monturas y accesorios de más de 100 marcas.
              <strong class="text-white">Disfruta de nuestros descuentos</strong> y compra en línea.
            </p>

            <ul class="flex flex-wrap gap-2">
              @for (c of chips; track c) {
                <li class="chip px-3.5 py-1.5 rounded-full text-sm font-medium text-white">{{ c }}</li>
              }
            </ul>

            <a routerLink="/tienda"
               class="cta group inline-flex items-center gap-3 px-7 py-3.5 rounded-xl text-base font-bold text-white">
              Ir a la tienda
              <span class="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">→</span>
            </a>
          </div>

          <!-- Productos -->
          @if (loadingProducts()) {
            <!-- Esqueletos del mismo tamaño que las tarjetas: reservan el espacio -->
            <div class="grid grid-cols-2 gap-3 md:gap-4" aria-hidden="true">
              @for (n of [1, 2, 3, 4]; track n) {
                <div class="flex flex-col rounded-2xl bg-white/90 overflow-hidden">
                  <div class="aspect-4/3 skeleton-shimmer"></div>
                  <div class="flex flex-col gap-2 px-3.5 pb-3.5 pt-2.5">
                    <div class="h-3.5 rounded skeleton-shimmer"></div>
                    <div class="h-3.5 w-2/3 rounded skeleton-shimmer"></div>
                    <div class="h-5 w-1/2 rounded skeleton-shimmer mt-1"></div>
                  </div>
                </div>
              }
            </div>
          } @else if (products().length) {
            <div class="grid grid-cols-2 gap-3 md:gap-4" aria-label="Algunos productos de la tienda">
              @for (p of products(); track p.id; let i = $index) {
                <a [routerLink]="['/productos', p.slug ?? p.id]" appReveal [appRevealDelay]="120 + i * 90"
                   class="tile group flex flex-col rounded-2xl bg-white overflow-hidden">
                  <div class="relative aspect-4/3 overflow-hidden p-3 flex items-center justify-center">
                    @if (discountPct(p); as pct) {
                      <span class="sale absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-full text-xs font-bold text-white">
                        -{{ pct }}%
                      </span>
                    }
                    <img [src]="p.images[0] | assetUrl" [alt]="p.name" width="300" height="225" loading="lazy"
                         class="max-w-full max-h-full object-contain transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div class="flex flex-col gap-1 px-3.5 pb-3.5 pt-2.5 border-t border-neutral-100 flex-1">
                    <p class="text-sm font-semibold leading-snug text-neutral-900 line-clamp-2">{{ p.name }}</p>
                    <div class="mt-auto flex items-baseline gap-2 flex-wrap">
                      <span class="price text-base font-extrabold">{{ price(p) }}</span>
                      @if (discountPct(p)) {
                        <span class="text-xs text-neutral-500 line-through">{{ listPrice(p) }}</span>
                      }
                    </div>
                  </div>
                </a>
              }
            </div>
          }
        </div>
      </section>
    }
  `,
  styles: [`
    .promo {
      background:
        radial-gradient(120% 90% at 100% 0%, oklch(0.32 0.14 290) 0%, transparent 55%),
        linear-gradient(135deg, oklch(0.16 0.05 275) 0%, oklch(0.22 0.09 290) 100%);
    }
    .glow { position: absolute; border-radius: 9999px; filter: blur(70px); opacity: .55; pointer-events: none; }
    .glow-a { width: 420px; height: 420px; left: -120px; bottom: -160px; background: oklch(0.55 0.2 300); }
    .glow-b { width: 360px; height: 360px; right: -80px; top: -140px; background: oklch(0.6 0.17 250); }

    .badge { background: linear-gradient(90deg, oklch(0.62 0.22 15), oklch(0.66 0.2 340)); box-shadow: 0 0 24px oklch(0.62 0.22 15 / .5); }
    .dot { width: 7px; height: 7px; border-radius: 9999px; background: #fff; animation: pulse-dot 1.4s ease-in-out infinite; }

    .headline-accent {
      background: linear-gradient(90deg, oklch(0.82 0.13 300), oklch(0.85 0.12 220));
      -webkit-background-clip: text; background-clip: text; color: transparent;
    }

    .chip { background: oklch(1 0 0 / .1); border: 1px solid oklch(1 0 0 / .18); backdrop-filter: blur(4px); }

    .cta {
      background: linear-gradient(90deg, var(--color-accent), oklch(0.6 0.2 320));
      box-shadow: 0 10px 30px -8px oklch(0.6 0.2 300 / .7);
      transition: transform .2s ease, box-shadow .2s ease;
    }
    .cta:hover { transform: translateY(-2px); box-shadow: 0 16px 36px -8px oklch(0.6 0.2 300 / .85); }

    .tile { box-shadow: 0 12px 30px -12px oklch(0 0 0 / .6); transition: transform .3s ease, box-shadow .3s ease; }
    .tile:hover { transform: translateY(-4px); box-shadow: 0 18px 36px -12px oklch(0 0 0 / .7); }
    /* Colores fijos: la tarjeta es blanca en ambos temas */
    .price { color: oklch(0.48 0.2 290); }
    .sale { background: linear-gradient(90deg, oklch(0.62 0.22 15), oklch(0.66 0.2 340)); }

    @keyframes pulse-dot { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .35; transform: scale(.7); } }
    @media (prefers-reduced-motion: reduce) { .dot { animation: none; } .cta:hover, .tile:hover { transform: none; } }
  `],
})
export class StorePromoComponent {
  protected readonly storeConfig = inject(StoreConfigService);
  private readonly productsService = inject(PublicProductsService);
  private readonly currency = inject(CurrencyService);

  /** Porcentaje de descuento redondeado, o 0 si no está en oferta. */
  protected discountPct(p: PublicProduct): number {
    if (!p.isOnSale || p.salePriceMxn == null || !p.priceMxn || p.salePriceMxn >= p.priceMxn) return 0;
    return Math.round((1 - p.salePriceMxn / p.priceMxn) * 100);
  }
  protected price(p: PublicProduct): string {
    return this.discountPct(p)
      ? this.currency.format(p.salePriceMxn!, p.salePriceUsd ?? p.priceUsd)
      : this.listPrice(p);
  }
  protected listPrice(p: PublicProduct): string {
    return this.currency.format(p.priceMxn, p.priceUsd);
  }

  protected readonly chips = ['🚚 Envío y seguro gratis', '⭐ Más de 100 marcas', '🔒 Pago seguro con MercadoPago'];

  // /products/popular aún viene vacío (no hay ventas que contar): se usa el listado completo.
  // null = aún cargando
  private readonly all = toSignal(
    this.productsService.getProducts().pipe(catchError(() => of([] as PublicProduct[]))),
    { initialValue: null },
  );
  protected readonly loadingProducts = computed(() => this.all() === null);
  // 4 con foto y existencia, primero los que están en oferta (van con el mensaje de descuentos),
  // de categorías distintas para que se vea variedad; si no alcanzan, se completa con el resto.
  protected readonly products = computed(() => {
    const pool = (this.all() ?? [])
      .filter(p => p.images?.length && p.isInStock !== false)
      .sort((a, b) => Number(b.isOnSale) - Number(a.isOnSale));
    const picked: typeof pool = [];
    const cats = new Set<string>();
    for (const p of pool) {
      const cat = p.categories?.[0]?.name ?? `#${p.id}`;
      if (!cats.has(cat)) { cats.add(cat); picked.push(p); }
      if (picked.length === 4) return picked;
    }
    const names = new Set(picked.map(p => p.name));
    for (const p of pool) {
      if (picked.length === 4) break;
      if (!names.has(p.name)) { names.add(p.name); picked.push(p); }
    }
    return picked;
  });
}
