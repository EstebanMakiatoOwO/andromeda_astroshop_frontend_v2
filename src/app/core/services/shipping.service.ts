import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ShippingRate {
  carrierCode:  string;
  methodCode:   string;
  carrierTitle: string;
  methodTitle:  string;
  price:        number;
}

const LAST_CP_KEY = 'astroshop_last_cp';

@Injectable({ providedIn: 'root' })
export class ShippingService {
  private readonly http = inject(HttpClient);

  /** Last postcode quoted successfully, so checkout can prefill what was typed on the product page. */
  readonly lastPostcode = signal(readLastCp());

  estimate(postcode: string, productId: number, qty = 1): Observable<ShippingRate[]> {
    return this.http.post<ShippingRate[]>(
      `${environment.apiBase}/api/v1/shipping/estimate`,
      { postcode, productId, qty },
    ).pipe(
      tap(() => {
        if (!/^\d{5}$/.test(postcode)) return;
        this.lastPostcode.set(postcode);
        try { sessionStorage.setItem(LAST_CP_KEY, postcode); } catch { /* sin storage: solo en memoria */ }
      }),
    );
  }
}

function readLastCp(): string {
  try { return sessionStorage.getItem(LAST_CP_KEY) ?? ''; } catch { return ''; }
}
