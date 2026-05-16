import { Component, signal, inject, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MarketDataService, Stock, ChatMessage } from '../../services/market-data';

@Component({
  selector: 'app-home',
  imports: [FormsModule, RouterLink, DecimalPipe],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomeComponent implements AfterViewInit {
  @ViewChild('chatEnd') chatEnd!: ElementRef;

  private svc = inject(MarketDataService);

  query = '';
  isLoading = signal(false);
  chatStarted = signal(false);

  messages = signal<ChatMessage[]>([{
    role: 'assistant',
    content: 'Hello! I\'m your AI investment assistant. Tell me what you\'re looking for — growth stocks, dividend income, sector exposure, or a specific theme — and I\'ll find the best options for you.',
    timestamp: new Date(),
    suggestions: ['Show me growth stocks', 'Best dividend investments', 'AI & Tech sector', 'Analyze my portfolio']
  }]);

  trendingThemes = [
    { label: 'Artificial Intelligence', icon: '🤖', color: '#4f8ef7' },
    { label: 'Clean Energy', icon: '⚡', color: '#22c55e' },
    { label: 'Dividend Income', icon: '💰', color: '#f59e0b' },
    { label: 'Semiconductors', icon: '💻', color: '#a78bfa' },
    { label: 'Healthcare', icon: '🏥', color: '#ec4899' },
    { label: 'Real Estate', icon: '🏢', color: '#14b8a6' },
  ];

  topMovers = this.svc.stocks
    .filter(s => s.type === 'stock')
    .sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct))
    .slice(0, 4);

  ngAfterViewInit() {
    this.scrollToBottom();
  }

  sendQuery(text?: string) {
    const q = (text || this.query).trim();
    if (!q) return;

    this.chatStarted.set(true);
    this.query = '';
    this.messages.update(msgs => [...msgs, { role: 'user', content: q, timestamp: new Date() }]);
    this.isLoading.set(true);

    setTimeout(() => {
      const response = this.svc.getAiResponse(q);
      this.messages.update(msgs => [...msgs, {
        role: 'assistant',
        content: response.content,
        timestamp: new Date(),
        suggestions: response.suggestions
      }]);
      this.isLoading.set(false);
      setTimeout(() => this.scrollToBottom(), 50);
    }, 800 + Math.random() * 600);
  }

  onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendQuery();
    }
  }

  formatMessage(content: string): string {
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }

  private scrollToBottom() {
    this.chatEnd?.nativeElement?.scrollIntoView({ behavior: 'smooth' });
  }

  getSparklinePath(sparkline: number[], width = 60, height = 24): string {
    if (!sparkline.length) return '';
    const min = Math.min(...sparkline);
    const max = Math.max(...sparkline);
    const range = max - min || 1;
    const pts = sparkline.map((v, i) => {
      const x = (i / (sparkline.length - 1)) * width;
      const y = height - ((v - min) / range) * height;
      return `${x},${y}`;
    });
    return `M ${pts.join(' L ')}`;
  }
}
