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
    9: '/images/smartwatch-2.jpg',
    10: '/images/smartwatch.jpg',
    11: '/images/audio.jpg',

    12: '/images/lamp.jpg',
    13: '/images/vase-design-minimaliste.jpg',
    14: '/images/ensemble-coussins-decoratifs.jpg',
    15: '/images/ensemble-coussins-decoratifs.jpg',

    16: '/images/sac-a-main.jpg',
    17: '/images/sneakers-urbaines.jpg',
    18: '/images/veste-decontractee.jpg',

    19: '/images/coffret-soins-visage.jpg',
    20: '/images/creme-hydratante.jpg',
    21: '/images/serum-visage.jpg',

    22: '/images/tapis-yoga.jpg',
    23: '/images/halteres-ajustables.jpg',
    24: '/images/gourde-sportive.jpg',

    25: '/images/accessoires.jpg',
    26: '/images/accessoires.jpg',
    27: '/images/accessoires.jpg',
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
            image: this.productImages[product.id] ?? '/images/accessoires.jpg',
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
