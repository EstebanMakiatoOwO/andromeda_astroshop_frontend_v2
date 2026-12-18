import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Banner {
  id: number;
  title: string;
  imageUrl: string;
  /** Vertical image for phones; null → use imageUrl */
  mobileImageUrl: string | null;
  linkUrl: string | null;
  sortOrder: number;
  isActive: number;
  /** Dónde se muestra: 'home' (carrusel) o 'astroturismo' (agenda de eventos). */
  placement?: BannerPlacement;
  createdAt: string;
}

export type BannerPlacement = 'home' | 'astroturismo';

export interface BannerRequest {
  title: string;
  imageUrl: string;
  mobileImageUrl?: string | null;
  linkUrl?: string | null;
  sortOrder?: number;
  isActive?: number;
}

@Injectable({ providedIn: 'root' })
export class BannerService {
  private readonly http      = inject(HttpClient);
  private readonly base      = `${environment.apiBase}/api/v1`;
  private readonly adminBase = `${environment.apiBase}/api/v1/admin`;

  getBanners(placement: BannerPlacement = 'home'): Observable<Banner[]> {
    return this.http.get<Banner[]>(`${this.base}/banners`, { params: { placement } });
  }

  createBanner(req: BannerRequest): Observable<Banner> {
    return this.http.post<Banner>(`${this.adminBase}/banners`, req);
  }

  updateBanner(id: number, req: BannerRequest): Observable<Banner> {
    return this.http.put<Banner>(`${this.adminBase}/banners/${id}`, { id, ...req });
  }

  deleteBanner(id: number): Observable<boolean> {
    return this.http.delete<boolean>(`${this.adminBase}/banners/${id}`);
  }
}
