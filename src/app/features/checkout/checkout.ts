import { Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { CartService } from '../../core/services/cart';
import { OrderService } from '../../core/services/order';
import type { OrderRequest, DeliveryMethod } from '../../core/models/order-request';
import { User } from '../../core/services/user';

@Component({
  imports: [DecimalPipe, RouterLink, ReactiveFormsModule, TranslatePipe],
  selector: 'app-checkout',
  styleUrl: './checkout.scss',
  templateUrl: './checkout.html',
})
export class Checkout {
  private readonly fb = inject(FormBuilder);
  private readonly orderService = inject(OrderService);

  protected readonly cartService = inject(CartService);

  protected readonly loading = signal(false);
  protected readonly error = signal(false);
  private readonly userService = inject(User);

  protected readonly checkoutForm = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    deliveryMethod: ['DELIVERY' as DeliveryMethod, Validators.required],
    address: ['', Validators.required],
    city: ['', Validators.required],
    province: ['', Validators.required],
    postalCode: [
      '',
      [Validators.required, Validators.pattern(/^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/)],
    ],
  });

  protected onDeliveryMethodChange(method: DeliveryMethod): void {
    const addressFields = [
      this.checkoutForm.controls.address,
      this.checkoutForm.controls.city,
      this.checkoutForm.controls.province,
      this.checkoutForm.controls.postalCode,
    ];

    addressFields.forEach((control) => {
      if (method === 'DELIVERY') {
        control.setValidators(
          control === this.checkoutForm.controls.postalCode
            ? [Validators.required, Validators.pattern(/^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/)]
            : Validators.required,
        );
      } else {
        control.clearValidators();
        control.setValue('');
      }

      control.updateValueAndValidity();
    });
  }

  constructor() {
    this.userService.getMyProfile().subscribe({
      next: (profile) => {
        this.checkoutForm.patchValue({
          firstName: profile.firstName,
          lastName: profile.lastName,
          email: profile.email,
          phone: profile.phone ?? '',
          address: profile.address ?? '',
          city: profile.city ?? '',
          province: profile.province ?? '',
          postalCode: profile.postalCode ?? '',
        });
      },
    });
  }

  protected submitOrder(): void {
    if (this.checkoutForm.invalid || this.loading()) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    if (this.cartService.items().length === 0) {
      return;
    }

    this.loading.set(true);
    this.error.set(false);

    const request: OrderRequest = {
      ...this.checkoutForm.getRawValue(),
      items: this.cartService.items().map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      })),
    };

    this.orderService.createCheckout(request).subscribe({
      next: (response) => {
        sessionStorage.setItem('fm-commerce-pending-order-id', String(response.orderId));
        window.location.href = response.checkoutUrl;
      },
      error: () => {
        this.loading.set(false);
        this.error.set(true);
      },
    });
  }
}
