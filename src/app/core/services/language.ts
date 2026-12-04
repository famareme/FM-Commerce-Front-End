import { Service, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export type SupportedLanguage = 'fr' | 'en';

@Service()
export class Language {
  private readonly translate = inject(TranslateService);

  readonly currentLanguage = signal<SupportedLanguage>('fr');

  constructor() {
    const savedLanguage = localStorage.getItem('fm-commerce-language');

    const initialLanguage: SupportedLanguage = savedLanguage === 'en' ? 'en' : 'fr';

    this.setLanguage(initialLanguage);
  }

  setLanguage(language: SupportedLanguage): void {
    this.translate.use(language);
    this.currentLanguage.set(language);

    localStorage.setItem('fm-commerce-language', language);
  }
}
