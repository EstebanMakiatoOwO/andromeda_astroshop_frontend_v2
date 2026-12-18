import { Component, inject, input } from '@angular/core';
import { ThemeService } from '../../../core/services/theme.service';

/** Imagotipo oficial de Andrómeda AstroShop, el mismo del navbar. */
@Component({
  selector: 'app-logo',
  standalone: true,
  template: `
    <img [src]="theme.isDark()
                  ? '/Astroshop/IMAGOTIPO-AndromedaSHOP-BLANCO.webp'
                  : '/Astroshop/IMAGOTIPO-AndromedaSHOP-COLOR.webp'"
         alt="Andromeda AstroShop"
         width="220" height="220"
         class="select-none block"
         [style.height.px]="size()"
         style="width:auto; object-fit:contain" />
  `,
})
export class LogoComponent {
  protected readonly theme = inject(ThemeService);
  /** Alto en px. El archivo trae margen transparente: el dibujo ocupa ~55% de esa altura. */
  size = input<number>(96);
}
