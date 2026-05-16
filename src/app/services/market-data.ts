import { Injectable, signal } from '@angular/core';

export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  volume: string;
  marketCap: string;
  pe: number;
  sector: string;
  type: 'stock' | 'etf' | 'crypto';
  description: string;
  sparkline: number[];
  high52w: number;
  low52w: number;
  dividend?: number;
  beta?: number;
  eps?: number;
}

export interface PortfolioHolding {
  symbol: string;
  name: string;
  shares: number;
  avgCost: number;
  currentPrice: number;
  allocation: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

export interface MarketIndex {
  name: string;
  value: number;
  change: number;
  changePct: number;
  sparkline: number[];
}

@Injectable({ providedIn: 'root' })
export class MarketDataService {

  readonly indices: MarketIndex[] = [
    { name: 'S&P 500', value: 5287.43, change: 42.18, changePct: 0.80, sparkline: this.wave(5200, 5300, 20) },
    { name: 'NASDAQ', value: 16428.82, change: 183.54, changePct: 1.13, sparkline: this.wave(16100, 16500, 20) },
    { name: 'DOW JONES', value: 39356.21, change: -87.42, changePct: -0.22, sparkline: this.wave(39200, 39500, 20) },
    { name: 'RUSSELL 2000', value: 2087.64, change: 18.31, changePct: 0.89, sparkline: this.wave(2040, 2100, 20) },
  ];

  readonly stocks: Stock[] = [
    {
      symbol: 'AAPL', name: 'Apple Inc.', price: 189.84, change: 2.43, changePct: 1.30,
      volume: '52.4M', marketCap: '$2.94T', pe: 29.4, sector: 'Technology',
      type: 'stock', description: 'Designs, manufactures, and markets smartphones, personal computers, tablets, wearables and accessories.',
      sparkline: this.wave(183, 192, 30), high52w: 198.23, low52w: 143.90, dividend: 0.96, beta: 1.24, eps: 6.43
    },
    {
      symbol: 'MSFT', name: 'Microsoft Corp.', price: 421.17, change: 5.82, changePct: 1.40,
      volume: '18.9M', marketCap: '$3.13T', pe: 36.8, sector: 'Technology',
      type: 'stock', description: 'Develops and supports software, services, devices, and solutions worldwide.',
      sparkline: this.wave(410, 425, 30), high52w: 430.82, low52w: 309.45, dividend: 3.0, beta: 0.92, eps: 11.45
    },
    {
      symbol: 'NVDA', name: 'NVIDIA Corp.', price: 924.79, change: 31.42, changePct: 3.52,
      volume: '43.2M', marketCap: '$2.27T', pe: 71.2, sector: 'Technology',
      type: 'stock', description: 'Provides graphics, compute and networking solutions worldwide.',
      sparkline: this.wave(870, 930, 30), high52w: 974.00, low52w: 373.27, beta: 1.67, eps: 12.96
    },
    {
      symbol: 'GOOGL', name: 'Alphabet Inc.', price: 178.63, change: -1.24, changePct: -0.69,
      volume: '21.3M', marketCap: '$2.21T', pe: 27.1, sector: 'Communication',
      type: 'stock', description: 'Provides various products and platforms in the United States and internationally.',
      sparkline: this.wave(174, 181, 30), high52w: 191.75, low52w: 121.46, beta: 1.06, eps: 6.59
    },
    {
      symbol: 'AMZN', name: 'Amazon.com Inc.', price: 192.45, change: 3.18, changePct: 1.68,
      volume: '34.7M', marketCap: '$2.02T', pe: 52.3, sector: 'Consumer Discretionary',
      type: 'stock', description: 'Engages in the retail sale of consumer products, advertising, and subscription services.',
      sparkline: this.wave(185, 195, 30), high52w: 201.20, low52w: 118.35, beta: 1.15, eps: 3.68
    },
    {
      symbol: 'META', name: 'Meta Platforms', price: 511.23, change: 8.94, changePct: 1.78,
      volume: '15.8M', marketCap: '$1.30T', pe: 28.3, sector: 'Communication',
      type: 'stock', description: 'Engages in the development of social media products and services worldwide.',
      sparkline: this.wave(498, 515, 30), high52w: 531.49, low52w: 274.38, beta: 1.31, eps: 18.06
    },
    {
      symbol: 'TSLA', name: 'Tesla Inc.', price: 167.38, change: -4.92, changePct: -2.85,
      volume: '91.4M', marketCap: '$533.1B', pe: 44.8, sector: 'Consumer Discretionary',
      type: 'stock', description: 'Designs, develops, manufactures, leases, and sells electric vehicles and energy products.',
      sparkline: this.wave(164, 178, 30), high52w: 278.98, low52w: 138.80, beta: 2.31, eps: 3.74
    },
    {
      symbol: 'JPM', name: 'JPMorgan Chase', price: 207.42, change: 1.86, changePct: 0.90,
      volume: '9.2M', marketCap: '$596.2B', pe: 12.4, sector: 'Financials',
      type: 'stock', description: 'Operates as a financial services company worldwide.',
      sparkline: this.wave(202, 210, 30), high52w: 220.82, low52w: 135.19, dividend: 5.0, beta: 1.12, eps: 16.23
    },
    {
      symbol: 'SPY', name: 'SPDR S&P 500 ETF', price: 527.92, change: 4.21, changePct: 0.80,
      volume: '78.3M', marketCap: '$490.2B', pe: 24.8, sector: 'Broad Market',
      type: 'etf', description: 'Tracks the S&P 500 index, providing exposure to 500 large-cap US stocks.',
      sparkline: this.wave(520, 530, 30), high52w: 534.45, low52w: 410.23, dividend: 1.58, beta: 1.0, eps: 0
    },
    {
      symbol: 'QQQ', name: 'Invesco QQQ Trust', price: 449.87, change: 5.03, changePct: 1.13,
      volume: '41.6M', marketCap: '$218.4B', pe: 35.2, sector: 'Technology',
      type: 'etf', description: 'Tracks the NASDAQ-100 index, focusing on large non-financial tech companies.',
      sparkline: this.wave(440, 453, 30), high52w: 463.12, low52w: 327.45, dividend: 0.59, beta: 1.1, eps: 0
    },
    {
      symbol: 'BTC', name: 'Bitcoin', price: 67842.50, change: 1842.30, changePct: 2.79,
      volume: '$38.2B', marketCap: '$1.34T', pe: 0, sector: 'Cryptocurrency',
      type: 'crypto', description: 'The first and largest cryptocurrency by market capitalization.',
      sparkline: this.wave(64000, 69000, 30), high52w: 73750.07, low52w: 25162.00, beta: 0, eps: 0
    },
    {
      symbol: 'ETH', name: 'Ethereum', price: 3182.40, change: -48.20, changePct: -1.49,
      volume: '$18.7B', marketCap: '$382.1B', pe: 0, sector: 'Cryptocurrency',
      type: 'crypto', description: 'A decentralized platform for smart contracts and decentralized applications.',
      sparkline: this.wave(3100, 3250, 30), high52w: 4092.00, low52w: 1520.00, beta: 0, eps: 0
    },
  ];

  readonly portfolio: PortfolioHolding[] = [
    { symbol: 'AAPL', name: 'Apple Inc.', shares: 50, avgCost: 158.20, currentPrice: 189.84, allocation: 22.4 },
    { symbol: 'MSFT', name: 'Microsoft Corp.', shares: 15, avgCost: 380.50, currentPrice: 421.17, allocation: 18.8 },
    { symbol: 'NVDA', name: 'NVIDIA Corp.', shares: 8, avgCost: 680.00, currentPrice: 924.79, allocation: 17.5 },
    { symbol: 'SPY', name: 'SPDR S&P 500 ETF', shares: 20, avgCost: 480.00, currentPrice: 527.92, allocation: 24.9 },
    { symbol: 'AMZN', name: 'Amazon.com Inc.', shares: 25, avgCost: 170.40, currentPrice: 192.45, allocation: 11.4 },
    { symbol: 'BTC', name: 'Bitcoin', shares: 0.08, avgCost: 52000, currentPrice: 67842.50, allocation: 5.0 },
  ];

  readonly watchlist = signal<string[]>(['TSLA', 'META', 'QQQ', 'ETH', 'JPM']);

  getStock(symbol: string): Stock | undefined {
    return this.stocks.find(s => s.symbol === symbol);
  }

  getAiResponse(query: string): { content: string; suggestions: string[] } {
    const q = query.toLowerCase();
    if (q.includes('growth') || q.includes('growth stock')) return this.aiResponses['growth stocks'];
    if (q.includes('dividend') || q.includes('income')) return this.aiResponses['dividend'];
    if (q.includes('tech') || q.includes('technology')) return this.aiResponses['tech'];
    if (q.includes('ai') || q.includes('artificial intelligence') || q.includes('nvidia') || q.includes('nvda')) return this.aiResponses['ai'];
    if (q.includes('portfolio') || q.includes('my holdings')) return this.aiResponses['portfolio'];
    return {
      content: `I found several investment options matching "${query}". Here are my top recommendations based on current market conditions, fundamentals, and momentum indicators. Would you like me to dive deeper into any specific aspect?`,
      suggestions: ['Show top picks', 'Filter by sector', 'Risk assessment', 'Compare options']
    };
  }

  toggleWatchlist(symbol: string) {
    this.watchlist.update(list =>
      list.includes(symbol) ? list.filter(s => s !== symbol) : [...list, symbol]
    );
  }

  private readonly aiResponses: Record<string, { content: string; suggestions: string[] }> = {
    'growth stocks': {
      content: `Based on current market analysis, here are top growth opportunities:\n\n**NVIDIA (NVDA)** — Dominant AI chip maker with 3.52% gain today. Revenue growing 265% YoY driven by data center demand.\n\n**Meta Platforms (META)** — Strong AI integration, up 1.78%. Ad revenue accelerating with Reels monetization.\n\n**Amazon (AMZN)** — AWS growth re-accelerating, up 1.68%. AI and cloud tailwinds remain strong.`,
      suggestions: ['Tell me more about NVDA', 'Show AI ETFs', 'Compare NVDA vs MSFT', 'Growth ETFs']
    },
    'dividend': {
      content: `Here are high-quality dividend investments for income-focused portfolios:\n\n**JPMorgan Chase (JPM)** — 5.0% yield, strong balance sheet, 10-year dividend growth streak.\n\n**Apple (AAPL)** — 0.96% yield but consistent buybacks add total shareholder return.\n\n**SPY ETF** — 1.58% yield with broad S&P 500 exposure and quarterly distributions.`,
      suggestions: ['High dividend ETFs', 'REIT options', 'Dividend growth stocks', 'Compare dividend yields']
    },
    'tech': {
      content: `The technology sector shows mixed signals today. NASDAQ up 1.13%, driven by semiconductor strength.\n\n**Bullish:** NVDA (+3.52%), MSFT (+1.40%), META (+1.78%) — AI spending thesis intact\n\n**Cautious:** GOOGL (-0.69%) faces regulatory headwinds in EU\n\n**Key theme:** AI infrastructure buildout continues to benefit chip makers and cloud providers.`,
      suggestions: ['AI semiconductor stocks', 'Cloud computing ETFs', 'Show NVDA analysis', 'Tech vs S&P 500']
    },
    'ai': {
      content: `AI is the dominant investment theme of 2024-2025. Key plays:\n\n**Pure-play AI chips:** NVIDIA (NVDA) — largest direct beneficiary\n\n**AI infrastructure:** Microsoft (MSFT) — Azure AI + OpenAI partnership\n\n**AI applications:** Meta (META) — AI-driven ad targeting, Llama models\n\n**ETF exposure:** Consider QQQ for broad tech/AI exposure with lower single-stock risk.`,
      suggestions: ['NVDA deep dive', 'AI ETF comparison', 'Risks of AI investing', 'International AI stocks']
    },
    'portfolio': {
      content: `Your portfolio analysis:\n\n**Total Value:** $42,847 | **Daily P&L:** +$584 (+1.38%)\n\n**Performance:** Your portfolio is outperforming the S&P 500 by 2.4% YTD.\n\n**Risk:** Overweight tech (61% vs 28% benchmark). Consider diversifying into financials or healthcare.\n\n**Opportunity:** Your NVDA position has the highest unrealized gain (+$1,958). Consider taking partial profits.`,
      suggestions: ['Rebalancing suggestions', 'Add defensive stocks', 'Tax-loss harvesting', 'Compare to benchmark']
    }
  };

  wave(min: number, max: number, points: number): number[] {
    const result: number[] = [];
    for (let i = 0; i < points; i++) {
      const noise = (Math.sin(i * 2.3) * 0.3 + Math.sin(i * 0.7) * 0.7) * 0.5 + 0.5;
      const trend = (i / (points - 1)) * 0.6 + noise * 0.4;
      result.push(min + (max - min) * trend);
    }
    return result;
  }
}
