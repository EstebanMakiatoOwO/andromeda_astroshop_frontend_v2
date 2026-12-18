export interface Brand {
  id: number;
  name: string;
  description: string;
  logoUrl: string | null;
  /** Logo para el modo oscuro del sitio (claro sobre fondo negro); null → logoUrl sobre recuadro blanco */
  darkLogoUrl?: string | null;
}
