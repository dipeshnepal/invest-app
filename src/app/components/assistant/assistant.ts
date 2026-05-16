import { Component, signal, inject, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MarketDataService, ChatMessage } from '../../services/market-data';

interface Conversation {
  id: number;
  title: string;
  lastMessage: string;
  time: string;
}

@Component({
  selector: 'app-assistant',
  imports: [FormsModule],
  templateUrl: './assistant.html',
  styleUrl: './assistant.scss',
})
export class AssistantComponent implements AfterViewChecked {
  @ViewChild('messagesEnd') messagesEnd!: ElementRef;

  svc = inject(MarketDataService);

  query = '';
  isLoading = signal(false);

  messages = signal<ChatMessage[]>([{
    role: 'assistant',
    content: 'Hi! I\'m your AI investment assistant powered by advanced market analysis. I can help you:\n\n• Discover stocks, ETFs, and crypto matching your criteria\n• Analyze portfolio risk and performance\n• Explain investment concepts and strategies\n• Compare investment options\n• Research market trends and sectors\n\nWhat would you like to explore today?',
    timestamp: new Date(),
    suggestions: ['Show me growth stocks', 'Analyze my portfolio', 'Best dividend investments', 'AI & Tech sector outlook']
  }]);

  conversations: Conversation[] = [
    { id: 1, title: 'AI Stock Picks', lastMessage: 'NVIDIA looks strong...', time: '2h ago' },
    { id: 2, title: 'Portfolio Analysis', lastMessage: 'Your tech exposure is high...', time: 'Yesterday' },
    { id: 3, title: 'ETF vs Stocks', lastMessage: 'For passive investors...', time: 'Mon' },
  ];

  activeConv = signal(0);

  quickPrompts = [
    'What are the best AI stocks right now?',
    'How do I diversify my portfolio?',
    'Explain P/E ratio',
    'Compare index funds vs ETFs',
    'What is dollar cost averaging?',
    'Best stocks for long-term growth',
  ];

  sendMessage(text?: string) {
    const q = (text || this.query).trim();
    if (!q) return;
    this.query = '';
    this.messages.update(m => [...m, { role: 'user', content: q, timestamp: new Date() }]);
    this.isLoading.set(true);

    setTimeout(() => {
      const resp = this.svc.getAiResponse(q);
      this.messages.update(m => [...m, {
        role: 'assistant', content: resp.content, timestamp: new Date(), suggestions: resp.suggestions
      }]);
      this.isLoading.set(false);
    }, 700 + Math.random() * 700);
  }

  onKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.sendMessage(); }
  }

  formatMessage(content: string): string {
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/^• /gm, '<span class="bullet">•</span> ')
      .replace(/\n/g, '<br>');
  }

  ngAfterViewChecked() {
    this.messagesEnd?.nativeElement?.scrollIntoView({ behavior: 'smooth' });
  }

  clearChat() {
    this.messages.set([{
      role: 'assistant',
      content: 'New conversation started. How can I help you with your investments today?',
      timestamp: new Date(),
      suggestions: ['Market overview', 'Portfolio review', 'Find opportunities']
    }]);
  }
}
