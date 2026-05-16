import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./components/home/home').then(m => m.HomeComponent) },
  { path: 'dashboard', loadComponent: () => import('./components/dashboard/dashboard').then(m => m.DashboardComponent) },
  { path: 'screener', loadComponent: () => import('./components/screener/screener').then(m => m.ScreenerComponent) },
  { path: 'market', loadComponent: () => import('./components/market/market').then(m => m.MarketComponent) },
  { path: 'watchlist', loadComponent: () => import('./components/watchlist/watchlist').then(m => m.WatchlistComponent) },
  { path: 'assistant', loadComponent: () => import('./components/assistant/assistant').then(m => m.AssistantComponent) },
  { path: '**', redirectTo: '' }
];
