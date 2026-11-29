import { describe, it, expect } from 'vitest';
import { TradingEngine } from '../TradingEngine';
import { DEFAULT_PORTFOLIO } from '../../utils/storage';
import { StockQuote } from '../../types/market';

const mockQuote = (symbol: string, currentPrice: number): StockQuote => ({
  symbol,
  name: symbol,
  sector: 'Tech',
  currentPrice,
  previousClose: currentPrice,
  change: 0,
  changePercent: 0,
  dayHigh: currentPrice,
  dayLow: currentPrice,
  volume: 100000,
  volatility: 0.025,
  beta: 1.2,
  candles: [],
});

describe('TradingEngine', () => {
  it('enforces minimum fee of ₹15 on small orders and proportional fee on large orders', () => {
    expect(TradingEngine.calculateFees(1000)).toBe(15);
    expect(TradingEngine.calculateFees(100000)).toBe(75);
  });

  it('rejects buy orders exceeding available cash', () => {
    const res = TradingEngine.validateBuy(DEFAULT_PORTFOLIO, 'RELIANCE', 100, 2800);
    expect(res.valid).toBe(false);
    expect(res.reason).toContain('Insufficient cash');
  });

  it('executes buy and sell orders with accurate average price and realized P&L', () => {
    const buy1 = TradingEngine.executeBuy(DEFAULT_PORTFOLIO, {
      symbol: 'TCS',
      quantity: 10,
      price: 4000,
      orderType: 'MARKET',
      stopLoss: 3800,
      takeProfit: 4400,
    });
    expect(buy1.updatedPortfolio.positions['TCS'].quantity).toBe(10);
    expect(buy1.trade.hasStopLoss).toBe(true);

    const sell1 = TradingEngine.executeSell(buy1.updatedPortfolio, {
      symbol: 'TCS',
      quantity: 5,
      price: 4200,
      orderType: 'MARKET',
    });
    expect(sell1.updatedPortfolio.positions['TCS'].quantity).toBe(5);
    expect(sell1.trade.realizedPnL).toBeGreaterThan(950); // 1000 gross minus fee
  });

  it('queues pending LIMIT orders and fills them when price crosses limit', () => {
    const { updatedPortfolio } = TradingEngine.placeLimitOrder(DEFAULT_PORTFOLIO, {
      symbol: 'INFY',
      side: 'BUY',
      quantity: 10,
      limitPrice: 1800,
      stopLoss: 1700,
    });
    expect(updatedPortfolio.pendingOrders?.length).toBe(1);

    // Price above limit -> stays pending
    const step1 = TradingEngine.processPendingOrders(updatedPortfolio, { INFY: mockQuote('INFY', 1850) });
    expect(step1.filledTrades.length).toBe(0);
    expect(step1.updatedPortfolio.pendingOrders?.length).toBe(1);

    // Price drops to <= limit -> fills!
    const step2 = TradingEngine.processPendingOrders(step1.updatedPortfolio, { INFY: mockQuote('INFY', 1795) });
    expect(step2.filledTrades.length).toBe(1);
    expect(step2.updatedPortfolio.pendingOrders?.length).toBe(0);
    expect(step2.updatedPortfolio.positions['INFY'].quantity).toBe(10);
  });
});
