import { Component, signal, inject, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { MarketDataService, Stock } from '../../services/market-data';

type SortField = 'price' | 'changePct' | 'marketCap' | 'pe' | 'name';

@Component({
  selector: 'app-screener',
  imports: [FormsModule, DecimalPipe],
  templateUrl: './screener.html',
  styleUrl: './screener.scss',
})
export class ScreenerComponent {
  svc = inject(MarketDataService);

  searchText = signal('');
  selectedType = signal<'all' | 'stock' | 'etf' | 'crypto'>('all');
  selectedSector = signal('all');
  sortField = signal<SortField>('changePct');
  sortAsc = signal(false);
  viewMode = signal<'grid' | 'table'>('grid');

  sectors = ['all', 'Technology', 'Communication', 'Consumer Discretionary', 'Financials', 'Broad Market', 'Cryptocurrency'];

  filtered = computed(() => {
    let stocks = this.svc.stocks;
    const q = this.searchText().toLowerCase();
    if (q) stocks = stocks.filter(s => s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q));
    if (this.selectedType() !== 'all') stocks = stocks.filter(s => s.type === this.selectedType());
    if (this.selectedSector() !== 'all') stocks = stocks.filter(s => s.sector === this.selectedSector());

    const field = this.sortField();
    stocks = [...stocks].sort((a, b) => {
      let va: any = a[field], vb: any = b[field];
      if (field === 'marketCap') {
        va = parseFloat(a.marketCap.replace(/[$TB]/g, '') || '0');
        vb = parseFloat(b.marketCap.replace(/[$TB]/g, '') || '0');
      }
      if (typeof va === 'string') return this.sortAsc() ? va.localeCompare(vb) : vb.localeCompare(va);
      return this.sortAsc() ? va - vb : vb - va;
    });
    return stocks;
  });

  watchlist = this.svc.watchlist;

  setType(t: string) { this.selectedType.set(t as 'all' | 'stock' | 'etf' | 'crypto'); }

  setSort(field: SortField) {
    if (this.sortField() === field) this.sortAsc.update(v => !v);
    else { this.sortField.set(field); this.sortAsc.set(false); }
  }

  isWatched(symbol: string): boolean { return this.watchlist().includes(symbol); }
  toggleWatch(symbol: string) { this.svc.toggleWatchlist(symbol); }

  getSparklinePath(stock: Stock, width = 60, height = 24): string {
    const s = stock.sparkline;
    const min = Math.min(...s), max = Math.max(...s);
    const range = max - min || 1;
    const pts = s.map((v, i) => `${(i / (s.length - 1)) * width},${height - ((v - min) / range) * height}`);
    return `M ${pts.join(' L ')}`;
  }

  getTypeColor(type: string): string {
    return { stock: '#4f8ef7', etf: '#22c55e', crypto: '#f59e0b' }[type] || '#4f8ef7';
  }
}
