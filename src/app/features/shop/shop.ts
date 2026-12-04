import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ProductService } from '../../core/services/product';
import { Language } from '../../core/services/language';
import { CartService } from '../../core/services/cart';
import type { Product } from '../../core/models/product';

@Component({
  imports: [TranslatePipe, DecimalPipe],
  selector: 'app-shop',
  styleUrl: './shop.scss',
  templateUrl: './shop.html',
})
export class Shop implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly translate = inject(TranslateService);
  private readonly language = inject(Language);
  private readonly cartService = inject(CartService);

  readonly products = this.productService.products;
  readonly loading = this.productService.loading;
  readonly error = this.productService.error;

  readonly searchTerm = signal('');
  readonly sortOption = signal('featured');
  readonly selectedCategory = signal('all');

  readonly filteredProducts = computed(() => {
    // Recalculate when the selected language changes.
    this.language.currentLanguage();

    const normalize = (value: string) =>
      value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase();

    const term = normalize(this.searchTerm().trim());
    const category = this.selectedCategory();

    const filtered = this.products().filter((product) => {
      if (!product.active) {
        return false;
      }
      const translatedName = this.translate.instant(product.name);
      const translatedDescription = this.translate.instant(product.description);

      const matchesName = normalize(translatedName).includes(term);
      const matchesDescription = normalize(translatedDescription).includes(term);
      const matchesCategory = category === 'all' || product.category === category;

      return (matchesName || matchesDescription) && matchesCategory;
    });

    switch (this.sortOption()) {
      case 'price-asc':
        return [...filtered].sort((a, b) => a.price - b.price);

      case 'price-desc':
        return [...filtered].sort((a, b) => b.price - a.price);

      case 'featured':
      default:
        return [...filtered].sort((a, b) => Number(b.featured) - Number(a.featured));
    }
  });

  clearFilters(): void {
    this.searchTerm.set('');
    this.sortOption.set('featured');
    this.selectedCategory.set('all');
  }

  retryProducts(): void {
    this.productService.loadProducts();
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product);
  }

  ngOnInit(): void {
    this.productService.loadProducts();
  }
}
