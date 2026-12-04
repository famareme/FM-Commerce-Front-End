import { Service, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import type { Product } from '../models/product';
import { environment } from '../../../environments/environment';

interface ProductApi {
  id: number;
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  active: boolean;
}

interface ProductPage {
  content: ProductApi[];
  totalElements: number;
}

@Service()
export class ProductService {
  private readonly http = inject(HttpClient);
  private loaded = false;

  private readonly apiUrl = `${environment.apiUrl}/products`;

  private readonly productImages: Record<number, string> = {
    1: '/images/laptop-dell.jpg',
    3: '/images/hp-elitebook.jpg',
    6: '/images/thinkpad-t14.jpg',
    7: '/images/thinkbook-14x.jpg',
    8: '/images/macbook.jpg',
  };

  readonly products = signal<Product[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  loadProducts(): void {
    if (this.loading() || this.loaded) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.http
      .get<ProductPage>(this.apiUrl)
      .pipe(
        map((page) =>
          page.content.map((product) => ({
            ...product,
            category: 'electronics',
            image: this.productImages[product.id] ?? '/images/laptop-dell.jpg',
            featured: false,
            available: product.active && product.stockQuantity > 0,
          })),
        ),
      )
      .subscribe({
        next: (products) => {
          this.products.set(products);
          this.loaded = true;
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Impossible de charger les produits.');
          this.loading.set(false);
        },
      });
  }
}
