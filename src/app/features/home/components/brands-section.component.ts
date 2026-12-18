import { Component, computed, inject, input } from '@angular/core';
import { Brand } from '../../../core/models/brand.model';
import { AssetUrlPipe } from '../../../shared/pipes/asset-url.pipe';
import { ThemeService } from '../../../core/services/theme.service';

/** Logo a mostrar según el tema: en modo oscuro, el logo oscuro si la marca lo tiene. */
export function brandLogo(b: Brand, dark: boolean): { url: string | null; darkTile: boolean } {
  if (dark && b.darkLogoUrl) return { url: b.darkLogoUrl, darkTile: true };
  return { url: b.logoUrl, darkTile: false };
}

const FALLBACK_BRANDS: Brand[] = [
  'Vaonis', 'Dwarf Lab', 'Sky-Watcher', 'Lunt Solar Systems', 'DayStar',
  'PlaneWave Instruments', 'Astro-Physics', 'Starizona', 'PrimaLuce Lab',
  'TeleVue', 'Baader Planetarium', 'Takahashi', 'William Optics', 'iOptron',
  'Explore Scientific', 'Askar', 'Celestron', 'ZWO', 'Antlia', 'Optolong',
  'ToupTek', 'Player One Astronomy', 'SharpStar', 'Losmandy', 'Software Bisque',
].map((name, i) => ({ id: -(i + 1), name, description: '', logoUrl: null }));

@Component({
  selector: 'app-brands-section',
  standalone: true,
  imports: [AssetUrlPipe],
  templateUrl: './brands-section.component.html',
})
export class BrandsSectionComponent {
  private readonly theme = inject(ThemeService);

  brands = input<Brand[]>([]);

  /** Cambia en vivo al alternar claro/oscuro */
  protected readonly isDark = this.theme.isDark;
  protected readonly brandLogo = brandLogo;

  protected readonly track = computed<Brand[]>(() => {
    const list = this.brands().length ? this.brands() : FALLBACK_BRANDS;
    return [...list, ...list, ...list, ...list];
  });
}
