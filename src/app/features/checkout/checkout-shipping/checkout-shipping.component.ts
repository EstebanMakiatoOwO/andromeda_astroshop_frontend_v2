import { Component, inject, signal, ViewChild, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { CurrencyService } from '../../../core/services/currency.service';
import { CheckoutBarComponent } from '../components/checkout-bar.component';
import { PublicFooterComponent } from '../../layout/footer/public-footer.component';
import { AddressFormComponent, AddressFormValue } from './components/address-form.component';

@Component({
  selector: 'app-checkout-shipping',
  standalone: true,
  imports: [RouterLink, CheckoutBarComponent, PublicFooterComponent, AddressFormComponent],
  templateUrl: './checkout-shipping.component.html',
})
export class CheckoutShippingComponent implements OnInit {
  protected readonly cart     = inject(CartService);
  protected readonly currency = inject(CurrencyService);
  private readonly router     = inject(Router);

  @ViewChild(AddressFormComponent) private addressForm!: AddressFormComponent;

  /** Envío gratis a todo México (Skydropx desactivado 2026-12-04): carrier "freeshipping" de Magento. */
  protected readonly shippingCarrier = 'freeshipping';
  protected readonly shippingMethod  = 'freeshipping';
  protected readonly submitted      = signal(false);
  protected readonly formValue      = signal<AddressFormValue | null>(null);

  protected get subtotalMxn(): number { return this.cart.subtotal(); }
  protected get subtotalUsd(): number { return this.cart.subtotalUsd(); }
  protected get shippingMxn(): number { return 0; }
  protected get totalMxn(): number    { return this.subtotalMxn + this.shippingMxn - this.discountMxn; }

  protected fmt(mxn: number, usd: number): string { return this.currency.format(mxn, usd); }

  private readonly pointsToRedeem = (history.state as { pointsToRedeem?: number; discountMxn?: number }).pointsToRedeem ?? 0;
  protected readonly discountMxn  = (history.state as { pointsToRedeem?: number; discountMxn?: number }).discountMxn  ?? 0;

  ngOnInit(): void {
    if (this.cart.isEmpty()) {
      this.cart.load().subscribe();
    }
  }

  protected onFormChange(val: AddressFormValue): void {
    this.formValue.set(val);
  }

  protected onContinue(): void {
    this.submitted.set(true);
    if (!this.addressForm?.isValid()) return;

    const form = this.addressForm.getValue();

    this.router.navigateByUrl('/checkout/pago', {
      state: {
        form,
        shippingCarrier:  this.shippingCarrier,
        shippingMethod:   this.shippingMethod,
        shippingPriceMxn: 0,
        pointsToRedeem:   this.pointsToRedeem,
        discountMxn:      this.discountMxn,
      }
    });
  }
}
