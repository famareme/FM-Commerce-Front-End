import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderService } from '../../../core/services/order';

@Component({
  imports: [RouterLink],
  selector: 'app-payment-cancel',
  styleUrl: './payment-cancel.scss',
  templateUrl: './payment-cancel.html',
})
export class PaymentCancel {
  private readonly route = inject(ActivatedRoute);
  private readonly orderService = inject(OrderService);

  protected readonly loading = signal(true);
  protected readonly cancelled = signal(false);
  protected readonly error = signal(false);

  constructor() {
    const orderId = Number(this.route.snapshot.queryParamMap.get('order_id'));

    if (!Number.isInteger(orderId) || orderId <= 0) {
      this.loading.set(false);
      this.error.set(true);
      return;
    }

    this.orderService.cancelStripePayment(orderId).subscribe({
      next: () => {
        this.cancelled.set(true);
        this.loading.set(false);
        sessionStorage.removeItem('fm-commerce-pending-order-id');
      },
      error: () => {
        this.loading.set(false);
        this.error.set(true);
      },
    });
  }
}
