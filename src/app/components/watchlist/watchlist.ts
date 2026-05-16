import { Component, inject, computed } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MarketDataService, Stock } from '../../services/market-data';

@Component({
  selector: 'app-watchlist',
  imports: [DecimalPipe, RouterLink],
  templateUrl: './watchlist.html',
  styleUrl: './watchlist.scss',
})
export class WatchlistComponent {
  svc = inject(MarketDataService);
  watchlist = this.svc.watchlist;

  watchedStocks = computed(() =>
    this.watchlist().map(sym => this.svc.getStock(sym)).filter(Boolean) as Stock[]
  );

  get totalWatchlistValue(): number {
    return this.watchedStocks().reduce((s, st) => s + st.price, 0);
  }

  removeFromWatchlist(symbol: string) { this.svc.toggleWatchlist(symbol); }

  getSparklinePath(stock: Stock, width = 100, height = 32): string {
    const s = stock.sparkline;
    const min = Math.min(...s), max = Math.max(...s);
    const range = max - min || 1;
    const pts = s.map((v, i) => `${(i / (s.length - 1)) * width},${height - ((v - min) / range) * height}`);
    return `M ${pts.join(' L ')}`;
  }

  getAreaPath(stock: Stock, width = 100, height = 32): string {
    return `${this.getSparklinePath(stock, width, height)} L ${width},${height} L 0,${height} Z`;
  }

  alerts = [
    { symbol: 'NVDA', type: 'price_above', value: 950, active: true },
    { symbol: 'TSLA', type: 'price_below', value: 160, active: false },
    { symbol: 'BTC', type: 'pct_change', value: 5, active: true },
  ];
}
