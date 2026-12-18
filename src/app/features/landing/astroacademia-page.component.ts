import { Component } from '@angular/core';
import { LandingHeroComponent, BRAND_ACCENTS } from './components/landing-hero.component';

/** AstroAcademia: venta de cursos. Por ahora solo anuncia que viene y junta interesados por WhatsApp. */
@Component({
  selector: 'app-astroacademia-page',
  standalone: true,
  imports: [LandingHeroComponent],
  templateUrl: './astroacademia-page.component.html',
})
export class AstroacademiaPageComponent {
  protected readonly accent = BRAND_ACCENTS.academia;

  protected readonly avisameUrl = 'https://wa.me/524427151880?text=' +
    encodeURIComponent('Hola, quiero que me avisen cuando abran los cursos de AstroAcademia.');

  protected readonly areas = [
    { icon: '🔭', title: 'Astronomía desde cero', desc: 'Aprende a reconocer el cielo, las constelaciones y los objetos que puedes observar.' },
    { icon: '⚙️', title: 'Domina tu equipo',      desc: 'Telescopios, monturas y cámaras: configuración, alineación y uso en campo.' },
    { icon: '📸', title: 'Astrofotografía',        desc: 'Captura y procesa tus imágenes del cielo profundo, planetas y Vía Láctea.' },
  ];
}
