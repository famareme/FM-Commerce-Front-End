import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [TranslatePipe, RouterLink],
  selector: 'app-promotions',
  styleUrl: './promotions.scss',
  templateUrl: './promotions.html',
})
export class Promotions {
  currentSlide = signal(0);

  nextSlide(): void {
    this.currentSlide.update((index) => (index + 1) % 3);
  }

  previousSlide(): void {
    this.currentSlide.update((index) => (index - 1 + 3) % 3);
  }

  goToSlide(index: number): void {
    this.currentSlide.set(index);
  }
}
