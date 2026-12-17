import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import type { Observable } from 'rxjs';
import type { OrderRequest } from '../models/order-request';
import type { OrderResponse } from '../models/order-response';
import type { OrderStatus } from '../models/order-response';
import { environment } from '../../../environments/environment';
import type { CheckoutResponse } from '../models/checkout-response';

@Service()
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/orders`;

  createOrder(request: OrderRequest): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(this.apiUrl, request);
  }

  createCheckout(request: OrderRequest): Observable<CheckoutResponse> {
    return this.http.post<CheckoutResponse>(`${environment.apiUrl}/payments/checkout`, request);
  }

  getMyOrders(): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(this.apiUrl);
  }

  getPaymentOrderStatus(orderId: number): Observable<OrderResponse> {
    return this.http.get<OrderResponse>(`${environment.apiUrl}/payments/orders/${orderId}/status`);
  }

  cancelStripePayment(orderId: number): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/payments/orders/${orderId}/cancel`, {});
  }

  getAllOrders(): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(`${this.apiUrl}/admin`);
  }

  updateOrderStatus(orderId: number, status: OrderStatus): Observable<OrderResponse> {
    return this.http.patch<OrderResponse>(`${this.apiUrl}/admin/${orderId}/status`, { status });
  }

  cancelOrder(orderId: number): Observable<OrderResponse> {
    return this.http.patch<OrderResponse>(`${this.apiUrl}/${orderId}/cancel`, {});
  }
}
