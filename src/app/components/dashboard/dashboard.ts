import { Component, inject, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { DecimalPipe, CurrencyPipe } from '@angular/common';
import { MarketDataService, PortfolioHolding } from '../../services/market-data';

@Component({
  selector: 'app-dashboard',
  imports: [DecimalPipe, CurrencyPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class DashboardComponent implements AfterViewInit {
  @ViewChild('donutCanvas') donutCanvas!: ElementRef<HTMLCanvasElement>;

  svc = inject(MarketDataService);

  portfolio = this.svc.portfolio;

  get totalValue(): number {
    return this.portfolio.reduce((s, h) => s + h.shares * h.currentPrice, 0);
  }

  get totalCost(): number {
    return this.portfolio.reduce((s, h) => s + h.shares * h.avgCost, 0);
  }

  get totalGain(): number { return this.totalValue - this.totalCost; }
  get totalGainPct(): number { return (this.totalGain / this.totalCost) * 100; }

  get dailyGain(): number {
    return this.portfolio.reduce((s, h) => {
      const stock = this.svc.getStock(h.symbol);
      return s + h.shares * (stock?.change ?? 0);
    }, 0);
  }

  getGain(h: PortfolioHolding): number { return (h.currentPrice - h.avgCost) * h.shares; }
  getGainPct(h: PortfolioHolding): number { return ((h.currentPrice - h.avgCost) / h.avgCost) * 100; }
  getMarketValue(h: PortfolioHolding): number { return h.shares * h.currentPrice; }

  getSparklinePath(symbol: string, width = 80, height = 28): string {
    const stock = this.svc.getStock(symbol);
    if (!stock) return '';
    const s = stock.sparkline;
    const min = Math.min(...s), max = Math.max(...s);
    const range = max - min || 1;
    const pts = s.map((v, i) => {
      const x = (i / (s.length - 1)) * width;
      const y = height - ((v - min) / range) * height;
      return `${x},${y}`;
    });
    return `M ${pts.join(' L ')}`;
  }

  colors = ['#4f8ef7', '#22c55e', '#a78bfa', '#f59e0b', '#ec4899', '#14b8a6'];

  getDonutPath(index: number): string {
    const total = this.portfolio.reduce((s, h) => s + h.allocation, 0);
    let start = 0;
    for (let i = 0; i < index; i++) start += this.portfolio[i].allocation;

    const startAngle = (start / total) * 2 * Math.PI - Math.PI / 2;
    const endAngle = ((start + this.portfolio[index].allocation) / total) * 2 * Math.PI - Math.PI / 2;

    const r = 70, cx = 80, cy = 80, r2 = 42;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const ix1 = cx + r2 * Math.cos(endAngle);
    const iy1 = cy + r2 * Math.sin(endAngle);
    const ix2 = cx + r2 * Math.cos(startAngle);
    const iy2 = cy + r2 * Math.sin(startAngle);
    const large = (this.portfolio[index].allocation / total) > 0.5 ? 1 : 0;

    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${r2} ${r2} 0 ${large} 0 ${ix2} ${iy2} Z`;
  }

  performanceData = [
    { label: 'Jan', value: 38200 }, { label: 'Feb', value: 39100 }, { label: 'Mar', value: 37800 },
    { label: 'Apr', value: 40200 }, { label: 'May', value: 41500 }, { label: 'Jun', value: 40800 },
    { label: 'Jul', value: 42100 }, { label: 'Aug', value: 43400 }, { label: 'Sep', value: 42847 },
  ];

  getChartPath(width = 580, height = 120): string {
    const min = Math.min(...this.performanceData.map(d => d.value));
    const max = Math.max(...this.performanceData.map(d => d.value));
    const range = max - min;
    const pts = this.performanceData.map((d, i) => {
      const x = (i / (this.performanceData.length - 1)) * width;
      const y = height - ((d.value - min) / range) * height * 0.85 - height * 0.07;
      return `${x},${y}`;
    });
    return `M ${pts.join(' L ')}`;
  }

  getChartArea(width = 580, height = 120): string {
    const path = this.getChartPath(width, height);
    return `${path} L ${width},${height} L 0,${height} Z`;
  }

  ngAfterViewInit() {}
}
