import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Header } from './layouts/main-layout/header/header';
import { Footer } from './layouts/main-layout/footer/footer';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
