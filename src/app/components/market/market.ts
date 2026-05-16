import { Component, inject } from '@angular/core';
import { DecimalPipe, NgStyle, SlicePipe } from '@angular/common';
import { MarketDataService } from '../../services/market-data';

@Component({
  selector: 'app-market',
  imports: [DecimalPipe, NgStyle, SlicePipe],
  templateUrl: './market.html',
  styleUrl: './market.scss',
})
export class MarketComponent {
  svc = inject(MarketDataService);
  indices = this.svc.indices;
  stocks = this.svc.stocks;

  heatmapColors = [
    { min: -3, max: -1.5, color: '#7f1d1d', text: '#fca5a5' },
    { min: -1.5, max: -0.5, color: '#991b1b', text: '#fca5a5' },
    { min: -0.5, max: 0, color: '#1c2a1e', text: '#86efac' },
    { min: 0, max: 0.5, color: '#14532d', text: '#86efac' },
    { min: 0.5, max: 1.5, color: '#15803d', text: '#dcfce7' },
    { min: 1.5, max: 4, color: '#16a34a', text: '#dcfce7' },
  ];

  getHeatStyle(changePct: number): { background: string; color: string } {
    const cfg = this.heatmapColors.find(c => changePct >= c.min && changePct < c.max)
      || this.heatmapColors[changePct >= 0 ? 5 : 0];
    return { background: cfg.color, color: cfg.text };
  }

  getSparklinePath(sparkline: number[], width = 80, height = 28): string {
    const min = Math.min(...sparkline), max = Math.max(...sparkline);
    const range = max - min || 1;
    const pts = sparkline.map((v, i) => `${(i / (sparkline.length - 1)) * width},${height - ((v - min) / range) * height}`);
    return `M ${pts.join(' L ')}`;
  }

  sectorData = [
    { name: 'Technology', change: 1.42, size: 28.3 },
    { name: 'Healthcare', change: -0.31, size: 13.1 },
    { name: 'Financials', change: 0.87, size: 12.8 },
    { name: 'Consumer Disc.', change: 0.54, size: 10.5 },
    { name: 'Communication', change: 1.05, size: 8.9 },
    { name: 'Industrials', change: -0.12, size: 8.2 },
    { name: 'Energy', change: -1.23, size: 4.3 },
    { name: 'Utilities', change: 0.28, size: 2.6 },
  ];
}
