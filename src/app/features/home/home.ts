import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Categories } from '../categories/categories';
import { Products } from '../products/products';
import { Promotions } from '../promotions/promotions';
import { StoreBenefits } from '../store-benefits/store-benefits';
import { Newsletter } from '../newsletter/newsletter';

@Component({
  imports: [TranslatePipe, RouterLink, Categories, Products, Promotions, StoreBenefits, Newsletter],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {}
