import { APP_INITIALIZER, ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { camelCaseInterceptor } from './core/interceptors/camel-case.interceptor';
import { AuthService } from './core/services/auth.service';
import { AUTH_SERVICE_TOKEN } from './core/tokens/auth.tokens';
import { StoreConfigService } from './core/services/store-config.service';
import { AffiliateService } from './core/services/affiliate.service';

registerLocaleData(localeEs);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
    ),
    provideHttpClient(withInterceptors([camelCaseInterceptor, authInterceptor])),
    { provide: AUTH_SERVICE_TOKEN, useExisting: AuthService },
    { provide: LOCALE_ID, useValue: 'es' },
    {
      // Dispara la carga del config lo antes posible sin bloquear el primer render:
      // bloquear el bootstrap en este fetch retrasaba el LCP en ~1.7s en todas las rutas,
      // incluidas las que no dependen de él (páginas informativas).
      provide: APP_INITIALIZER,
      useFactory: (cfg: StoreConfigService) => () => { cfg.load().subscribe(); },
      deps: [StoreConfigService],
      multi: true,
    },
    {
      // Links de afiliado: guarda ?from=codigo de la URL de entrada (30 días)
      provide: APP_INITIALIZER,
      useFactory: (affiliate: AffiliateService) => () => affiliate.captureFromUrl(),
      deps: [AffiliateService],
      multi: true,
    },
  ],
};
