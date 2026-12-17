import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, concatMap, of, take, takeWhile, timer } from 'rxjs';
import { OrderService } from '../../../core/services/order';
import { CartService } from '../../../core/services/cart';

@Component({
  imports: [RouterLink],
  selector: 'app-payment-success',
  styleUrl: './payment-success.scss',
  templateUrl: './payment-success.html',
})
export class PaymentSuccess {
  private readonly route = inject(ActivatedRoute);
  private readonly orderService = inject(OrderService);
  private readonly cartService = inject(CartService);

  protected readonly loading = signal(true);
  protected readonly confirmed = signal(false);
  protected readonly error = signal(false);

  constructor() {
    const sessionId = this.route.snapshot.queryParamMap.get('session_id');
    const orderId = sessionStorage.getItem('fm-commerce-pending-order-id');

    if (!sessionId || !orderId || !Number.isInteger(Number(orderId)) || Number(orderId) <= 0) {
      this.loading.set(false);
      this.error.set(true);
      return;
    }

    this.verifyPayment(Number(orderId));
  }

  private verifyPayment(orderId: number): void {
    timer(0, 3000)
      .pipe(
        take(10),
        concatMap(() =>
          this.orderService.getPaymentOrderStatus(orderId).pipe(catchError(() => of(null))),
        ),
        takeWhile(
          (order) => order === null || order.status === 'PENDING' || order.status === 'CONFIRMED',
          true,
        ),
      )
      .subscribe({
        next: (order) => {
          if (order?.status === 'CONFIRMED') {
            this.confirmed.set(true);
            this.cartService.clearCart();
            sessionStorage.removeItem('fm-commerce-pending-order-id');
          }
        },
        complete: () => {
          this.loading.set(false);

          if (!this.confirmed()) {
            this.error.set(true);
          }
        },
      });
  }
}
