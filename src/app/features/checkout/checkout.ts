import { Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { CartService } from '../../core/services/cart';
import { OrderService } from '../../core/services/order';
import type { OrderRequest } from '../../core/models/order-request';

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
  protected readonly orderSuccess = signal(false);
  protected readonly orderNumber = signal<number | null>(null);

  protected readonly checkoutForm = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    address: ['', Validators.required],
    city: ['', Validators.required],
    province: ['', Validators.required],
    postalCode: [
      '',
      [Validators.required, Validators.pattern(/^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/)],
    ],
  });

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

    this.orderService.createOrder(request).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.orderNumber.set(response.id);
        this.orderSuccess.set(true);
        this.cartService.clearCart();
      },
      error: () => {
        this.loading.set(false);
        this.error.set(true);
      },
    });
  }
}
