export type OrderStatus =
  'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface OrderItemResponse {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export type DeliveryMethod = 'DELIVERY' | 'PICKUP';
export interface OrderResponse {
  id: number;
  orderDate: string;
  status: OrderStatus;
  deliveryMethod: DeliveryMethod;
  totalAmount: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  shippingAddress: string;
  city: string;
  province: string;
  postalCode: string;
  items: OrderItemResponse[];
}
