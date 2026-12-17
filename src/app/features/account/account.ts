import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { User } from '../../core/services/user';
import { OrderService } from '../../core/services/order';
import type { UserResponse } from '../../core/models/user-response';
import type { UserUpdateRequest } from '../../core/models/user-update-request';
import type { OrderResponse } from '../../core/models/order-response';
import { RouterLink } from '@angular/router';
import { Language } from '../../core/services/language';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink, TranslatePipe, ReactiveFormsModule],
  selector: 'app-account',
  styleUrl: './account.scss',
  templateUrl: './account.html',
})
export class Account {
  private readonly userService = inject(User);
  private readonly orderService = inject(OrderService);
  private readonly fb = inject(FormBuilder);

  protected readonly profile = signal<UserResponse | null>(null);
  protected readonly orders = signal<OrderResponse[]>([]);

  protected readonly loadingProfile = signal(false);
  protected readonly loadingOrders = signal(false);

  protected readonly profileError = signal(false);
  protected readonly ordersError = signal(false);

  protected readonly editingProfile = signal(false);
  protected readonly savingProfile = signal(false);
  protected readonly profileUpdateSuccess = signal(false);
  protected readonly profileUpdateError = signal(false);

  protected readonly cancellingOrderId = signal<number | null>(null);
  protected readonly cancelOrderError = signal(false);

  protected readonly language = inject(Language);

  protected readonly profileForm = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    phone: ['', [Validators.maxLength(30)]],
    address: ['', [Validators.required, Validators.maxLength(255)]],
    city: ['', [Validators.required, Validators.maxLength(100)]],
    province: ['', [Validators.required, Validators.maxLength(100)]],
    postalCode: [
      '',
      [Validators.required, Validators.pattern(/^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/)],
    ],
  });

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

  protected openEditProfile(): void {
    const profile = this.profile();

    if (!profile) {
      return;
    }

    this.profileForm.patchValue({
      firstName: profile.firstName,
      lastName: profile.lastName,
      phone: profile.phone ?? '',
      address: profile.address ?? '',
      city: profile.city ?? '',
      province: profile.province ?? '',
      postalCode: profile.postalCode ?? '',
    });

    this.profileUpdateSuccess.set(false);
    this.profileUpdateError.set(false);
    this.editingProfile.set(true);
  }

  protected cancelEditProfile(): void {
    this.editingProfile.set(false);
    this.profileUpdateError.set(false);
    this.profileForm.reset();
  }

  protected saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    const request: UserUpdateRequest = this.profileForm.getRawValue();

    this.savingProfile.set(true);
    this.profileUpdateError.set(false);
    this.profileUpdateSuccess.set(false);

    this.userService.updateMyProfile(request).subscribe({
      next: (response) => {
        this.profile.set(response);
        this.savingProfile.set(false);
        this.editingProfile.set(false);
        this.profileUpdateSuccess.set(true);
      },
      error: () => {
        this.savingProfile.set(false);
        this.profileUpdateError.set(true);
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
