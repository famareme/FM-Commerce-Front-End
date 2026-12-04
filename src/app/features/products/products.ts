import { Component, computed, inject, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ProductService } from '../../core/services/product';

@Component({
  imports: [TranslatePipe, RouterLink, DecimalPipe],
  selector: 'app-products',
  styleUrl: './products.scss',
  templateUrl: './products.html',
})
export class Products implements OnInit {
  readonly productService = inject(ProductService);

  readonly products = computed(() =>
    this.productService
      .products()
      .filter((product) => product.active)
      .slice(0, 4),
  );

  ngOnInit(): void {
    this.productService.loadProducts();
  }
}
