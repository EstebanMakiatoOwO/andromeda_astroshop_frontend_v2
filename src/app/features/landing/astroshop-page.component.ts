import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { LandingHeroComponent, BRAND_ACCENTS } from './components/landing-hero.component';
import { BrandsSectionComponent } from '../home/components/brands-section.component';
import { HeroCarouselComponent } from '../home/components/hero-carousel.component';
import { ThemeService } from '../../core/services/theme.service';
import { BrandsService } from '../../core/services/brands.service';

@Component({
  selector: 'app-astroshop-page',
  standalone: true,
  imports: [LandingHeroComponent, BrandsSectionComponent, HeroCarouselComponent],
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

  protected readonly banners = [
    { desktop: '/Banners/OPTOLONG-10_.webp',    mobile: '/Banners/OPTOLONG-10_mobile.webp' },
    { desktop: '/Banners/S30-PRO-_1_.webp',     mobile: '/Banners/S30-PRO-_1_mobile.webp' },
  ];

  protected readonly categories = [
    { label: 'Telescopios' },
    { label: 'Binoculares' },
    { label: 'Astrofotografía' },
    { label: 'Accesorios' },
  ];
}
