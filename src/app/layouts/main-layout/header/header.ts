import { Component, inject, signal, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Language, SupportedLanguage } from '../../../core/services/language';
import { CartService } from '../../../core/services/cart';
import { AuthService } from '../../../core/services/auth';
import { User } from '../../../core/services/user';

@Component({
  imports: [TranslatePipe, RouterLink, RouterLinkActive],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header implements OnInit {
  protected readonly language = inject(Language);
  protected readonly cartService = inject(CartService);
  protected readonly authService = inject(AuthService);

  protected readonly userService = inject(User);
  protected readonly userProfile = signal<string>('');

  private readonly router = inject(Router);

  protected changeLanguage(lang: SupportedLanguage): void {
    this.language.setLanguage(lang);
  }

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.loadUserProfile();
    }
  }

  private loadUserProfile(): void {
    this.userService.getMyProfile().subscribe({
      next: (user) => {
        this.userProfile.set(`${user.firstName} ${user.lastName}`);
      },
      error: () => {
        this.userProfile.set('');
      },
    });
  }
  protected logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
