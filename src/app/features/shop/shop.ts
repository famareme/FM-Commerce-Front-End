import { Component, computed, HostListener, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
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

  readonly selectedProduct = signal<Product | null>(null);
  readonly selectedQuantity = signal(1);

  readonly remainingStock = computed(() => {
    const product = this.selectedProduct();

    if (!product) {
      return 0;
    }

    const cartItem = this.cartService.items().find((item) => item.product.id === product.id);

    return Math.max(0, product.stockQuantity - (cartItem?.quantity ?? 0));
  });

  readonly searchTerm = signal('');
  readonly sortOption = signal('featured');
  private readonly categoryStorageKey = 'fm-commerce-category';
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly validCategories = [
    'all',
    'electronics',
    'home-decor',
    'fashion',
    'beauty',
    'sport',
    'accessories',
  ];

  readonly selectedCategory = signal(this.getSavedCategory());

  private getSavedCategory(): string {
    const savedCategory =
      typeof localStorage !== 'undefined' ? localStorage.getItem(this.categoryStorageKey) : null;

    return savedCategory && this.validCategories.includes(savedCategory) ? savedCategory : 'all';
  }

  selectCategory(category: string): void {
    if (!this.validCategories.includes(category)) {
      return;
    }

    this.selectedCategory.set(category);

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.categoryStorageKey, category);
    }
  }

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
    this.selectCategory('all');
  }

  retryProducts(): void {
    this.productService.loadProducts();
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product);
  }

  openProductDetails(product: Product): void {
    this.selectedProduct.set(product);
    this.selectedQuantity.set(this.remainingStock() > 0 ? 1 : 0);
  }

  closeProductDetails(): void {
    this.selectedProduct.set(null);
    this.selectedQuantity.set(1);
  }

  decreaseSelectedQuantity(): void {
    this.selectedQuantity.update((quantity) => Math.max(1, quantity - 1));
  }

  increaseSelectedQuantity(): void {
    this.selectedQuantity.update((quantity) => Math.min(this.remainingStock(), quantity + 1));
  }

  addSelectedProductToCart(): void {
    const product = this.selectedProduct();
    const quantity = this.selectedQuantity();

    if (!product || quantity < 1 || quantity > this.remainingStock()) {
      return;
    }

    for (let i = 0; i < quantity; i++) {
      this.cartService.addToCart(product);
    }

    this.closeProductDetails();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.closeProductDetails();
  }

  ngOnInit(): void {
    const category = this.route.snapshot.queryParamMap.get('category');

    if (category) {
      this.selectCategory(category);
    }

    this.productService.loadProducts();
  }
}
