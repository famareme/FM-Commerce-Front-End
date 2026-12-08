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

  private readonly productCategories: Record<number, string> = {
    1: 'electronics',
    3: 'electronics',
    6: 'electronics',
    7: 'electronics',
    8: 'electronics',
    9: 'electronics',
    10: 'electronics',
    11: 'electronics',

    12: 'home-decor',
    13: 'home-decor',
    14: 'home-decor',
    15: 'home-decor',

    16: 'fashion',
    17: 'fashion',
    18: 'fashion',

    19: 'beauty',
    20: 'beauty',
    21: 'beauty',

    22: 'sport',
    23: 'sport',
    24: 'sport',

    25: 'accessories',
    26: 'accessories',
    27: 'accessories',
  };

  private readonly productImages: Record<number, string> = {
    1: '/images/laptop-dell.jpg',
    3: '/images/hp-elitebook.jpg',
    6: '/images/thinkpad-t14.jpg',
    7: '/images/thinkbook-14x.jpg',
    8: '/images/macbook.jpg',
    9: '/images/smartwatch-2.jpeg',
    10: '/images/smartwatch.jpeg',
    11: '/images/audio.jpeg',

    12: '/images/lamp.jpeg',
    13: '/images/vase-design-minimaliste.jpeg',
    14: '/images/ensemble-coussins-decoratifs.jpeg',
    15: '/images/ensemble-coussins-decoratifs.jpeg',

    16: '/images/sac-a-main.jpeg',
    17: '/images/sneakers-urbaines.jpeg',
    18: '/images/veste-decontractee.jpeg',

    19: '/images/coffret-soins-visage.jpeg',
    20: '/images/creme-hydratante.jpeg',
    21: '/images/serum-visage.jpeg',

    22: '/images/tapis-yoga.jpeg',
    23: '/images/halteres-ajustables.jpeg',
    24: '/images/gourde-sportive.jpeg',

    25: '/images/accessoires.jpeg',
    26: '/images/accessoires.jpeg',
    27: '/images/accessoires.jpeg',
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
      .get<ProductPage>(this.apiUrl, {
        params: { page: 0, size: 100 },
      })
      .pipe(
        map((page) =>
          page.content.map((product) => ({
            ...product,
            category: this.productCategories[product.id] ?? 'electronics',
            image: this.productImages[product.id] ?? '/images/accessoires.jpeg',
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
