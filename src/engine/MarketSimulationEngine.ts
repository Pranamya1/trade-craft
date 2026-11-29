import { StockQuote, Candle, MarketRegime } from '../types/market';

/**
 * Geometric Brownian Motion & regime-based price simulator.
 * Generates synthetic candles with volatility and macro trend shifts.
 */
export class MarketSimulationEngine {
  /**
   * Steps the market forward by 1 candle for a specific stock.
   */
  static stepStock(
    stock: StockQuote,
    regime: MarketRegime = 'BULL',
    overrideDrift?: number
  ): StockQuote {
    let drift = 0.0005; // default slight positive bias (annual ~12%)
    let vol = stock.volatility;

    switch (regime) {
      case 'BULL':
        drift = 0.0035;
        vol = stock.volatility * 0.9;
        break;
      case 'BEAR':
        drift = -0.0030;
        vol = stock.volatility * 1.3;
        break;
      case 'CRASH':
        drift = -0.025; // severe drop
        vol = stock.volatility * 2.8;
        break;
      case 'HIGH_VOLATILITY':
        drift = 0.0002;
        vol = stock.volatility * 2.4;
        break;
      case 'SIDEWAYS':
        drift = 0.0;
        vol = stock.volatility * 0.5;
        break;
      case 'EARNINGS_BREAKOUT':
        drift = 0.045; // gap up
        vol = stock.volatility * 3.0;
        break;
    }

    if (overrideDrift !== undefined) {
      drift = overrideDrift;
    }

    // Normal random distribution using Box-Muller transform
    const u1 = Math.random() || 0.0001;
    const u2 = Math.random() || 0.0001;
    const z = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);

    const priceChangePct = drift + (vol * z);
    const open = stock.currentPrice;
    let close = Math.round((open * (1 + priceChangePct)) * 100) / 100;
    if (close < 1) close = 1; // avoid zero / negative prices

    const high = Math.round((Math.max(open, close) + (Math.abs(z) * open * vol * 0.5)) * 100) / 100;
    const low = Math.round((Math.min(open, close) - (Math.abs(z) * open * vol * 0.5)) * 100) / 100;
    const volume = Math.floor(stock.volume * (0.8 + Math.random() * 0.6));

    // Next simulated timestamp
    const lastCandle = stock.candles[stock.candles.length - 1];
    let nextDateStr = new Date().toISOString().split('T')[0];
    if (lastCandle) {
      const d = new Date(lastCandle.time);
      d.setDate(d.getDate() + 1);
      nextDateStr = d.toISOString().split('T')[0];
    }

    const newCandle: Candle = {
      time: nextDateStr,
      open,
      high: Math.max(open, close, high),
      low: Math.min(open, close, low),
      close,
      volume
    };

    const newCandles = [...stock.candles.slice(-80), newCandle]; // retain sliding window of 80 candles
    const change = Math.round((close - stock.previousClose) * 100) / 100;
    const changePercent = Math.round(((change / stock.previousClose) * 100) * 100) / 100;

    return {
      ...stock,
      currentPrice: close,
      dayHigh: Math.max(stock.dayHigh, high),
      dayLow: Math.min(stock.dayLow, low),
      change,
      changePercent,
      volume,
      candles: newCandles
    };
  }

  /**
   * Batch steps all stocks forward.
   */
  static stepAllStocks(
    stocks: StockQuote[],
    regime: MarketRegime = 'BULL'
  ): StockQuote[] {
    return stocks.map(stock => this.stepStock(stock, regime));
  }

  /**
   * Fast-forwards the market for N steps.
   * Useful for the "Interactive Chart Replay & statistical fast-forward" feature.
   */
  static fastForward(
    stock: StockQuote,
    steps: number,
    regime: MarketRegime = 'BULL'
  ): { updatedStock: StockQuote; generatedCandles: Candle[] } {
    let curr = stock;
    const addedCandles: Candle[] = [];

    for (let i = 0; i < steps; i++) {
      curr = this.stepStock(curr, regime);
      addedCandles.push(curr.candles[curr.candles.length - 1]);
    }

    return {
      updatedStock: curr,
      generatedCandles: addedCandles
    };
  }
}
