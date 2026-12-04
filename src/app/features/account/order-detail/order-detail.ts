import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { OrderService } from '../../../core/services/order';
import type { OrderResponse } from '../../../core/models/order-response';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Language } from '../../../core/services/language';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink, TranslatePipe],
  selector: 'app-order-detail',
  styleUrl: './order-detail.scss',
  templateUrl: './order-detail.html',
})
export class OrderDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly orderService = inject(OrderService);
  protected readonly language = inject(Language);

  protected readonly order = signal<OrderResponse | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal(false);
  protected readonly notFound = signal(false);
  protected readonly cancelling = signal(false);
  protected readonly cancelError = signal(false);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const orderId = Number(params.get('id'));

      if (!Number.isInteger(orderId) || orderId <= 0) {
        this.order.set(null);
        this.notFound.set(true);
        return;
      }

      this.loadOrder(orderId);
    });
  }

  private loadOrder(orderId: number): void {
    this.loading.set(true);
    this.error.set(false);
    this.notFound.set(false);
    this.order.set(null);

    this.orderService.getMyOrders().subscribe({
      next: (orders) => {
        const selectedOrder = orders.find((item) => item.id === orderId);

        this.order.set(selectedOrder ?? null);
        this.notFound.set(!selectedOrder);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set(true);
      },
    });
  }

  protected cancelOrder(): void {
    const currentOrder = this.order();

    if (!currentOrder) {
      return;
    }

    const confirmed = window.confirm(
      this.language.currentLanguage() === 'fr'
        ? 'Voulez-vous vraiment annuler cette commande ?'
        : 'Are you sure you want to cancel this order?',
    );

    if (!confirmed) {
      return;
    }

    this.cancelling.set(true);
    this.cancelError.set(false);

    this.orderService.cancelOrder(currentOrder.id).subscribe({
      next: (updatedOrder) => {
        this.order.set(updatedOrder);
        this.cancelling.set(false);
      },
      error: () => {
        this.cancelling.set(false);
        this.cancelError.set(true);
      },
    });
  }
}
