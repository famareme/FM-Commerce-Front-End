export interface OrderItemRequest {
  productId: number;
  quantity: number;
}

export interface OrderRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  items: OrderItemRequest[];
}
