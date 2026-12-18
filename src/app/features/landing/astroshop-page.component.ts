import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { LandingHeroComponent, BRAND_ACCENTS } from './components/landing-hero.component';
import { BrandsSectionComponent } from '../home/components/brands-section.component';
import { HeroCarouselComponent } from '../home/components/hero-carousel.component';
import { ThemeService } from '../../core/services/theme.service';
import { BrandsService } from '../../core/services/brands.service';
import { PublicCategoriesService } from '../../core/services/public-categories.service';
import { PublicCategory } from '../../core/models/public-category.model';

@Component({
  selector: 'app-astroshop-page',
  standalone: true,
  imports: [LandingHeroComponent, BrandsSectionComponent, HeroCarouselComponent, RouterLink],
  templateUrl: './astroshop-page.component.html',
})
export class AstroshopPageComponent {
  protected readonly theme  = inject(ThemeService);
  protected readonly accent = BRAND_ACCENTS.shop;
  // Si la API falla, el carrusel cae a su lista de nombres por defecto.
  protected readonly brands = toSignal(
    inject(BrandsService).getBrands().pipe(catchError(() => of([]))),
    { initialValue: [] },
  );

  private static readonly ICONS: Record<string, string> = {
    telescopios: '🔭', binoculares: '👀', astrofotografia: '📷',
    monturas: '⚙️', souvenirs: '🎁', solar: '☀️',
  };

  // Las mismas categorías principales del menú de la tienda (sin "nivel"), cada una al catálogo filtrado.
  private readonly tree = toSignal(
    inject(PublicCategoriesService).getTree().pipe(catchError(() => of([] as PublicCategory[]))),
    { initialValue: [] as PublicCategory[] },
  );
  protected readonly categories = computed(() =>
    this.tree()
      .filter(c => c.showInMenu !== false && c.slug !== 'nivel')
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(c => ({ id: c.id, label: c.name, icon: AstroshopPageComponent.ICONS[c.slug] ?? '✨' })),
  );
}
