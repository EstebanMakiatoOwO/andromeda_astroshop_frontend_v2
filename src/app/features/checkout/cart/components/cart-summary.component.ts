import { Component, DestroyRef, OnInit, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, debounceTime, switchMap, catchError, of } from 'rxjs';
import { CurrencyService } from '../../../../core/services/currency.service';
import { LoyaltyService, RedeemPreview } from '../../../../core/services/loyalty.service';
import { PublicAuthService } from '../../../../core/services/public-auth.service';

const SHIPPING_MXN = 14500;
const SHIPPING_USD = 841;

@Component({
  selector: 'app-cart-summary',
  standalone: true,
  templateUrl: './cart-summary.component.html',
})
export class CartSummaryComponent implements OnInit {
  subtotal    = input.required<number>();
  subtotalUsd = input.required<number>();
  itemCount   = input.required<number>();
  loyaltyPts  = input.required<number>();

  checkout = output<{ pointsToRedeem: number; discountMxn: number }>();

  protected readonly pointsInput    = signal(0);
  protected readonly preview        = signal<RedeemPreview | null>(null);
  protected readonly previewLoading = signal(false);
  /** True from the moment the points change until their preview arrives (covers the debounce too). */
  protected readonly previewPending = signal(false);
  protected readonly loyaltyBalance = signal(0);

  protected readonly auth    = inject(PublicAuthService);
  private readonly loyalty   = inject(LoyaltyService);
  private readonly currency  = inject(CurrencyService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly points$ = new Subject<number>();

  ngOnInit(): void {
    if (this.auth.isAuthenticated()) {
      this.loyalty.getMyAccount()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(acc => this.loyaltyBalance.set(acc.pointsBalance));
    }

    this.points$.pipe(
      debounceTime(500),
      switchMap(pts => {
        if (pts <= 0) { this.preview.set(null); return of(null); }
        this.previewLoading.set(true);
        return this.loyalty.redeemPreview(pts, Math.round(this.subtotal() * 100)).pipe(
          catchError(() => of(null))
        );
      }),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(result => {
      this.preview.set(result);
      if (result) this.pointsInput.set(result.pointsToRedeem); // clamp del back
      this.previewLoading.set(false);
      this.previewPending.set(false);
    });
  }

  protected onPointsChange(field: HTMLInputElement): void {
    // Digits only (no "-", "e", decimals), capped at the balance
    const digits = field.value.replace(/\D/g, '');
    const n = Math.min(parseInt(digits, 10) || 0, this.loyaltyBalance());
    // When the clamped value equals the previous one the [value] binding doesn't re-render,
    // so the field could keep showing what was typed ("-5", "99999"): write it back directly
    field.value = digits === '' ? '' : String(n);
    this.requestPreview(n);
  }

  protected useAllPoints(): void {
    this.requestPreview(this.loyaltyBalance());
  }

  protected clearPoints(): void {
    // Through the stream too, so a preview still in flight can't bring the discount back
    this.requestPreview(0);
  }

  private requestPreview(points: number): void {
    this.pointsInput.set(points);
    this.previewPending.set(true);
    this.points$.next(points);
  }

  protected get discountMxn(): number { return (this.preview()?.discountMxn ?? 0) / 100; }
  protected get total(): number       { return this.subtotal() + SHIPPING_MXN - this.discountMxn; }
  protected get totalUsd(): number    { return this.subtotalUsd() + SHIPPING_USD; }

  protected fmt(mxn: number, usd: number): string { return this.currency.format(mxn, usd); }

  protected onCheckout(): void {
    if (this.previewPending()) return;
    // Only redeem what the backend confirmed; a failed preview means no discount
    this.checkout.emit({ pointsToRedeem: this.preview()?.pointsToRedeem ?? 0, discountMxn: this.discountMxn });
  }
}
