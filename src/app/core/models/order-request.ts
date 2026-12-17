export interface OrderItemRequest {
  productId: number;
  quantity: number;
}

export type DeliveryMethod = 'DELIVERY' | 'PICKUP';

export interface OrderRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  deliveryMethod: DeliveryMethod;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  items: OrderItemRequest[];
}
