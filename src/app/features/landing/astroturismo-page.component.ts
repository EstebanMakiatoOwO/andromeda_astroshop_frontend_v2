import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';
import { catchError, of } from 'rxjs';
import { LandingHeroComponent, BRAND_ACCENTS } from './components/landing-hero.component';
import { ThemeService } from '../../core/services/theme.service';
import { Banner, BannerService } from '../../core/services/banner.service';

interface Experience {
  icon: string;
  title: string;
  desc: string;
  /** id de una sección de esta página a la que lleva la tarjeta */
  anchor?: string;
  cta?: string;
}

@Component({
  selector: 'app-astroturismo-page',
  standalone: true,
  imports: [LandingHeroComponent, RouterLink, NgTemplateOutlet],
  templateUrl: './astroturismo-page.component.html',
})
export class AstroturismoPageComponent {
  protected readonly theme  = inject(ThemeService);
  protected readonly accent = BRAND_ACCENTS.turismo;

  /** Banners de la agenda (Admin → Banners → "Dónde se muestra: AstroTurismo"). null = cargando. */
  protected readonly agenda = toSignal<Banner[] | null>(
    inject(BannerService).getBanners('astroturismo').pipe(catchError(() => of([]))),
    { initialValue: null },
  );

  private readonly whatsappBase = 'https://wa.me/524427151880?text=';
  protected readonly avisameAgendaUrl = this.whatsappBase +
    encodeURIComponent('Hola, quiero que me avisen cuando publiquen la agenda de eventos de AstroTurismo.');
  protected readonly boletosUrl = this.whatsappBase +
    encodeURIComponent('Hola, me interesa apartar mi lugar en el próximo campamento astronómico.');

  protected readonly experiences: Experience[] = [
    { icon: '🌙', title: 'Noches de observación',   desc: 'Sesiones guiadas bajo cielos oscuros con telescopios profesionales.' },
    { icon: '🏕️', title: 'Campamentos astronómicos', desc: 'Experiencias de 1 o más noches en destinos de cielos oscuros.', anchor: 'boletos', cta: 'Ver boletos' },
    { icon: '📸', title: 'Astrofotografía',           desc: 'Talleres prácticos para capturar galaxias, nebulosas y planetas.' },
    { icon: '🪐', title: 'Charlas y conferencias',    desc: 'Presentaciones educativas sobre astronomía y ciencia del espacio.' },
    { icon: '🛶', title: 'Astroturismo de aventura', desc: 'Actividades al aire libre combinando astronomía y naturaleza.' },
    { icon: '👶', title: 'Experimentos para los mas chicos', desc: 'Actividades educativas diseñadas para pequeños interesados en astronomía.' },
  ];

  protected isExternal(url: string): boolean {
    return /^https?:\/\//i.test(url);
  }

  protected scrollTo(id: string, event?: Event): void {
    event?.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
