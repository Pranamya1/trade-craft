import { describe, it, expect } from 'vitest';
import { AITutorEngine } from '../AITutorEngine';
import { TradingEngine } from '../TradingEngine';
import { DEFAULT_PORTFOLIO } from '../../utils/storage';
import { StockQuote } from '../../types/market';

const volatileStock: StockQuote = {
  symbol: 'ZOMATO',
  name: 'Zomato',
  sector: 'Tech',
  currentPrice: 250,
  previousClose: 250,
  change: 0,
  changePercent: 0,
  dayHigh: 255,
  dayLow: 245,
  volume: 1000000,
  volatility: 0.038,
  beta: 1.8,
  candles: [],
};

describe('AITutorEngine', () => {
  it('warns when buying a volatile stock without a Stop-Loss', () => {
    const { updatedPortfolio, trade } = TradingEngine.executeBuy(DEFAULT_PORTFOLIO, {
      symbol: 'ZOMATO',
      quantity: 20,
      price: 250,
      orderType: 'MARKET',
    });
    const advice = AITutorEngine.analyzeTradeExecution(trade, updatedPortfolio, volatileStock);
    expect(advice).not.toBeNull();
    expect(advice?.severity).toBe('warning');
    expect(advice?.title).toContain('Unprotected');
  });

  it('flags unprotected drawdown when time fast-forwards', () => {
    const { updatedPortfolio } = TradingEngine.executeBuy(DEFAULT_PORTFOLIO, {
      symbol: 'ZOMATO',
      quantity: 20,
      price: 250,
      orderType: 'MARKET',
    });
    const droppedQuote = { ...volatileStock, currentPrice: 235 }; // -6%
    const marked = TradingEngine.markToMarket(updatedPortfolio, { ZOMATO: droppedQuote });
    const alerted = new Set<string>();

    const insight = AITutorEngine.analyzeTimeProgression(marked, { ZOMATO: droppedQuote }, alerted);
    expect(insight).not.toBeNull();
    expect(insight?.advice.severity).toBe('alert');
    expect(insight?.advice.title).toContain('Time-Lapse Warning');
  });
});
