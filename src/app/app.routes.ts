import { Routes } from '@angular/router';
import { Home } from './features/home/home';
import { Shop } from './features/shop/shop';
import { Cart } from './features/cart/cart';
import { Checkout } from './features/checkout/checkout';
import { Register } from './features/auth/register/register';
import { Login } from './features/auth/login/login';
import { authGuard } from './core/guards/auth-guard';
import { Account } from './features/account/account';
import { OrderDetail } from './features/account/order-detail/order-detail';
import { adminGuard } from './core/guards/admin-guard';
import { Orders } from './features/admin/orders/orders';
import { ForgotPassword } from './features/auth/forgot-password/forgot-password';
import { ResetPassword } from './features/auth/reset-password/reset-password';
import { PaymentSuccess } from './features/payment/payment-success/payment-success';
import { PaymentCancel } from './features/payment/payment-cancel/payment-cancel';

export const routes: Routes = [
  { path: '', component: Home, title: 'Accueil' },
  { path: 'shop', component: Shop, title: 'Boutique' },
  { path: 'cart', component: Cart, title: 'Panier' },
  {
    path: 'checkout',
    component: Checkout,
    canActivate: [authGuard],
    title: 'Finaliser ma commande',
  },
  {
    path: 'account',
    component: Account,
    canActivate: [authGuard],
    title: 'Mon compte',
  },
  {
    path: 'account/orders/:id',
    component: OrderDetail,
    canActivate: [authGuard],
    title: 'Détail de la commande',
  },
  { path: 'login', component: Login, title: 'Connexion' },
  {
    path: 'forgot-password',
    component: ForgotPassword,
    title: 'Mot de passe oublié',
  },
  {
    path: 'reset-password',
    component: ResetPassword,
    title: 'Réinitialiser le mot de passe',
  },
  { path: 'register', component: Register, title: 'Créer un compte' },
  {
    path: 'admin/orders',
    component: Orders,
    canActivate: [adminGuard],
    title: 'Gestion des commandes',
  },
  {
    path: 'payment/success',
    component: PaymentSuccess,
    title: 'Paiement confirmé',
  },
  {
    path: 'payment/cancel',
    component: PaymentCancel,
    title: 'Paiement annulé',
  },
  { path: '**', redirectTo: '' },
];
