import { Component, inject, signal } from '@angular/core';
import { OrderService } from '../../../core/services/order';
import type { OrderResponse, OrderStatus } from '../../../core/models/order-response';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [CurrencyPipe, DatePipe, TranslatePipe],
  selector: 'app-orders',
  styleUrl: './orders.scss',
  templateUrl: './orders.html',
})
export class Orders {
  private readonly orderService = inject(OrderService);

  readonly orders = signal<OrderResponse[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.orderService.getAllOrders().subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('ADMIN.ORDERS.LOAD_ERROR');
        this.isLoading.set(false);
      },
    });
  }

  updateStatus(orderId: number, status: OrderStatus): void {
    this.orderService.updateOrderStatus(orderId, status).subscribe({
      next: (updatedOrder) => {
        this.orders.update((orders) =>
          orders.map((order) => (order.id === updatedOrder.id ? updatedOrder : order)),
        );
      },
      error: () => {
        this.errorMessage.set('ADMIN.ORDERS.UPDATE_ERROR');
      },
    });
  }

  getAvailableStatuses(currentStatus: OrderStatus): OrderStatus[] {
    switch (currentStatus) {
      case 'PENDING':
        return ['PENDING', 'CONFIRMED', 'CANCELLED'];

      case 'CONFIRMED':
        return ['CONFIRMED', 'PROCESSING', 'CANCELLED'];

      case 'PROCESSING':
        return ['PROCESSING', 'SHIPPED'];

      case 'SHIPPED':
        return ['SHIPPED', 'DELIVERED'];

      case 'DELIVERED':
      case 'CANCELLED':
        return [currentStatus];
    }
  }
}
