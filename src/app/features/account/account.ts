import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { User } from '../../core/services/user';
import { OrderService } from '../../core/services/order';
import type { UserResponse } from '../../core/models/user-response';
import type { OrderResponse } from '../../core/models/order-response';
import { RouterLink } from '@angular/router';
import { Language } from '../../core/services/language';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink, TranslatePipe],
  selector: 'app-account',
  styleUrl: './account.scss',
  templateUrl: './account.html',
})
export class Account {
  private readonly userService = inject(User);
  private readonly orderService = inject(OrderService);

  protected readonly profile = signal<UserResponse | null>(null);
  protected readonly orders = signal<OrderResponse[]>([]);

  protected readonly loadingProfile = signal(false);
  protected readonly loadingOrders = signal(false);

  protected readonly profileError = signal(false);
  protected readonly ordersError = signal(false);

  protected readonly cancellingOrderId = signal<number | null>(null);
  protected readonly cancelOrderError = signal(false);

  protected readonly language = inject(Language);

  constructor() {
    this.loadProfile();
    this.loadOrders();
  }

  private loadProfile(): void {
    this.loadingProfile.set(true);
    this.profileError.set(false);

    this.userService.getMyProfile().subscribe({
      next: (response) => {
        this.profile.set(response);
        this.loadingProfile.set(false);
      },
      error: () => {
        this.loadingProfile.set(false);
        this.profileError.set(true);
      },
    });
  }

  private loadOrders(): void {
    this.loadingOrders.set(true);
    this.ordersError.set(false);

    this.orderService.getMyOrders().subscribe({
      next: (response) => {
        this.orders.set(response);
        this.loadingOrders.set(false);
      },
      error: () => {
        this.loadingOrders.set(false);
        this.ordersError.set(true);
      },
    });
  }

  protected cancelOrder(orderId: number): void {
    const confirmed = window.confirm(
      this.language.currentLanguage() === 'fr'
        ? 'Voulez-vous vraiment annuler cette commande ?'
        : 'Are you sure you want to cancel this order?',
    );

    if (!confirmed) {
      return;
    }

    this.cancellingOrderId.set(orderId);
    this.cancelOrderError.set(false);

    this.orderService.cancelOrder(orderId).subscribe({
      next: (updatedOrder) => {
        this.orders.update((orders) =>
          orders.map((order) => (order.id === updatedOrder.id ? updatedOrder : order)),
        );

        this.cancellingOrderId.set(null);
      },
      error: () => {
        this.cancellingOrderId.set(null);
        this.cancelOrderError.set(true);
      },
    });
  }
}
