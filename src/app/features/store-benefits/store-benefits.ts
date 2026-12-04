import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [TranslatePipe],
  selector: 'app-store-benefits',
  styleUrl: './store-benefits.scss',
  templateUrl: './store-benefits.html',
})
export class StoreBenefits {}
