import { Component, DestroyRef, HostListener, computed, inject, input, signal, effect } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, filter, map, of, switchMap } from 'rxjs';
import { PublicCategory } from '../../../core/models/public-category.model';
import { PublicProduct } from '../../../core/models/public-product.model';
import { LoyaltyAccount } from '../../../core/models/loyalty.model';
import { PublicAuthService } from '../../../core/services/public-auth.service';
import { PublicProductsService } from '../../../core/services/public-products.service';
import { LoyaltyService } from '../../../core/services/loyalty.service';
import { CurrencyService } from '../../../core/services/currency.service';
import { ThemeService } from '../../../core/services/theme.service';
import { CartService } from '../../../core/services/cart.service';
import { StoreConfigService } from '../../../core/services/store-config.service';
import { AssetUrlPipe } from '../../../shared/pipes/asset-url.pipe';

@Component({
  selector: 'app-public-navbar',
  standalone: true,
  imports: [AssetUrlPipe, RouterLink, RouterLinkActive],
  templateUrl: './public-navbar.component.html',
})
export class PublicNavbarComponent {
  private readonly productsService = inject(PublicProductsService);
  private readonly loyaltyService  = inject(LoyaltyService);
  private readonly destroyRef      = inject(DestroyRef);
  protected readonly auth          = inject(PublicAuthService);
  protected readonly currency      = inject(CurrencyService);
  protected readonly theme         = inject(ThemeService);
  protected readonly cartService   = inject(CartService);
  protected readonly storeConfig   = inject(StoreConfigService);

  categories = input<PublicCategory[]>([]);

  private readonly router = inject(Router);
  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(e => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  // Close every menu after navigating, so links inside them don't leave them open
  private readonly closeMenusOnNavigate = effect(() => {
    this.currentUrl();
    this.mobileMenuOpen.set(false);
    this.userMenuOpen.set(false);
    this.megaOpen.set(false);
  });

  /**
   * The site is two "pages": the store (home "/", catalog, products, cart) and Andrómeda
   * (Conócenos, AstroTurismo…). Each one gets its own navbar, with a link to jump to the other.
   */
  protected readonly inStore = computed(() => {
    if (!this.storeConfig.ecommerceEnabled()) return false;
    const path = this.currentUrl().split(/[?#]/)[0];
    return ['/tienda', '/catalogo', '/productos', '/carrito'].some(p => path === p || path.startsWith(p + '/'));
  });

  protected readonly firstName = computed(() => (this.auth.currentUser()?.name ?? '').trim().split(/\s+/)[0]);

  // The store navbar has a second row on desktop; the layout and sticky elements read its
  // height from --nav-h, which styles.css switches with this class.
  private readonly syncNavHeight = effect(() => {
    document.documentElement.classList.toggle('nav-store', this.inStore());
  });

  protected readonly landingLinks = [
    { path: '/conocenos',    label: 'Conócenos' },
    { path: '/astroshop',    label: 'AstroShop' },
    { path: '/astroturismo', label: 'AstroTurismo' },
    { path: '/astrodome',    label: 'AstroDome' },
    { path: '/astroacademia', label: 'AstroAcademia' },
    { path: '/rancho',       label: 'Rancho La Concepción' },
    { path: '/guias',        label: 'Guías' },
    { path: '/galeria',      label: 'Galería' },
    { path: '/contacto',     label: 'Contacto' },
  ];

  protected readonly megaOpen       = signal(false);
  protected readonly mobileMenuOpen = signal(false);
  protected readonly userMenuOpen   = signal(false);

  protected readonly loyaltyAccount = toSignal<LoyaltyAccount | null>(
    toObservable(this.auth.isAuthenticated).pipe(
      switchMap(isAuth => isAuth ? this.loyaltyService.getMyAccount() : of(null)),
    ),
    { initialValue: null },
  );

  protected readonly navCategories = computed(() =>
    this.categories().filter(c => c.showInMenu !== false && c.slug !== 'nivel')
  );
  protected readonly nivelChildren = computed(() =>
    this.categories().find(c => c.slug === 'nivel')?.children ?? []
  );

  // ── Search ────────────────────────────────────────────────────────────
  protected readonly searchQuery       = signal('');
  protected readonly searchResults     = signal<PublicProduct[]>([]);
  protected readonly isSearching       = signal(false);
  protected readonly showDropdown      = signal(false);

  private readonly searchSubject = new Subject<string>();

  constructor() {
    this.searchSubject.pipe(
      debounceTime(350),
      distinctUntilChanged(),
      filter(q => q.trim().length >= 2),
      switchMap(q => {
        this.isSearching.set(true);
        return this.productsService.search(q);
      }),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: results => {
        this.searchResults.set(results.slice(0, 6));
        this.isSearching.set(false);
        this.showDropdown.set(true);
      },
      error: () => this.isSearching.set(false),
    });
  }

  protected onSearchInput(value: string): void {
    this.searchQuery.set(value);
    if (value.trim().length < 2) {
      this.showDropdown.set(false);
      this.searchResults.set([]);
      return;
    }
    this.searchSubject.next(value.trim());
  }

  protected goToProduct(product: PublicProduct): void {
    this.router.navigate(['/productos', product.slug ?? product.id]);
    this.clearSearch();
  }

  protected seeAllResults(): void {
    this.router.navigate(['/catalogo'], { queryParams: { q: this.searchQuery().trim() } });
    this.clearSearch();
  }

  protected clearSearch(): void {
    this.searchQuery.set('');
    this.showDropdown.set(false);
    this.searchResults.set([]);
  }

  protected toggleMobileMenu(): void {
    this.mobileMenuOpen.update(v => !v);
    if (this.mobileMenuOpen()) this.showDropdown.set(false);
  }

  @HostListener('document:click')
  protected onDocumentClick(): void {
    this.showDropdown.set(false);
    this.userMenuOpen.set(false);
  }

  protected formatPrice(product: PublicProduct): string {
    return this.currency.format(product.priceMxn, product.priceUsd);
  }

  // ── Mega menu ─────────────────────────────────────────────────────────
  private closeTimer: ReturnType<typeof setTimeout> | null = null;

  protected openMega(): void {
    if (this.showDropdown()) return;
    if (this.closeTimer) { clearTimeout(this.closeTimer); this.closeTimer = null; }
    this.megaOpen.set(true);
  }

  protected scheduleMegaClose(): void {
    this.closeTimer = setTimeout(() => this.megaOpen.set(false), 120);
  }

  protected formatPts(n: number): string {
    return n.toLocaleString('es-MX');
  }
}
