import { Service, computed, signal } from '@angular/core';
import type { Product } from '../models/product';
import type { CartItem } from '../models/cart-item';

@Service()
export class CartService {
  private readonly storageKey = 'fm-commerce-cart';

  private readonly cartItems = signal<CartItem[]>(this.loadCart());

  readonly items = this.cartItems.asReadonly();

  readonly totalItems = computed(() =>
    this.cartItems().reduce((total, item) => total + item.quantity, 0),
  );

  readonly subtotal = computed(() =>
    this.cartItems().reduce((total, item) => total + item.product.price * item.quantity, 0),
  );

  private loadCart(): CartItem[] {
    try {
      if (typeof localStorage === 'undefined') {
        return [];
      }

      const stored = localStorage.getItem(this.storageKey);

      if (!stored) {
        return [];
      }

      const parsed: unknown = JSON.parse(stored);

      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed
        .filter((item): item is CartItem => {
          if (typeof item !== 'object' || item === null) {
            return false;
          }

          const candidate = item as CartItem;

          return (
            typeof candidate.product === 'object' &&
            candidate.product !== null &&
            typeof candidate.product.id === 'number' &&
            typeof candidate.product.price === 'number' &&
            typeof candidate.product.stockQuantity === 'number' &&
            typeof candidate.quantity === 'number' &&
            Number.isFinite(candidate.quantity)
          );
        })
        .map((item) => ({
          ...item,
          quantity: Math.min(Math.floor(item.quantity), item.product.stockQuantity),
        }))
        .filter(
          (item) => item.product.active && item.product.stockQuantity > 0 && item.quantity > 0,
        );
    } catch {
      return [];
    }
  }

  private saveCart(items: CartItem[]): CartItem[] {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.storageKey, JSON.stringify(items));
      }
    } catch {
      // Le panier reste utilisable en mémoire si le stockage est indisponible.
    }

    return items;
  }

  addToCart(product: Product): void {
    if (!product.active || product.stockQuantity <= 0) {
      return;
    }

    this.cartItems.update((items) => {
      const existingItem = items.find((item) => item.product.id === product.id);

      if (existingItem) {
        if (existingItem.quantity >= product.stockQuantity) {
          return items;
        }

        return this.saveCart(
          items.map((item) =>
            item.product.id === product.id
              ? {
                  ...item,
                  product,
                  quantity: item.quantity + 1,
                }
              : item,
          ),
        );
      }

      return this.saveCart([...items, { product, quantity: 1 }]);
    });
  }

  updateQuantity(productId: number, quantity: number): void {
    this.cartItems.update((items) =>
      this.saveCart(
        items.flatMap((item) => {
          if (item.product.id !== productId) {
            return [item];
          }

          if (!item.product.active || item.product.stockQuantity <= 0) {
            return [];
          }

          return [
            {
              ...item,
              quantity: Math.min(Math.max(1, Math.floor(quantity)), item.product.stockQuantity),
            },
          ];
        }),
      ),
    );
  }

  removeFromCart(productId: number): void {
    this.cartItems.update((items) =>
      this.saveCart(items.filter((item) => item.product.id !== productId)),
    );
  }

  clearCart(): void {
    this.cartItems.set([]);
    this.saveCart([]);
  }
}
