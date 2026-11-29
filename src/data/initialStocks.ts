import { StockQuote, Candle } from '../types/market';

// Realistic Indian / Global style initial stocks for educational breadth
function generateInitialCandles(basePrice: number, count: number = 60, volatility: number = 0.015): Candle[] {
  const candles: Candle[] = [];
  let currentPrice = basePrice;
  const now = new Date();
  
  for (let i = count; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dateStr = d.toISOString().split('T')[0];

    // random walk with slight upward bias
    const changePct = (Math.random() - 0.48) * volatility * 2;
    const open = currentPrice;
    const close = Math.round((open * (1 + changePct)) * 100) / 100;
    const high = Math.round((Math.max(open, close) + (Math.random() * open * volatility * 0.8)) * 100) / 100;
    const low = Math.round((Math.min(open, close) - (Math.random() * open * volatility * 0.8)) * 100) / 100;
    const volume = Math.floor(50000 + Math.random() * 250000);

    candles.push({
      time: dateStr,
      open,
      high,
      low,
      close,
      volume,
    });

    currentPrice = close;
  }
  return candles;
}

export const INITIAL_STOCKS: StockQuote[] = [
  {
    symbol: 'RELIANCE',
    name: 'Reliance Industries Ltd',
    sector: 'Energy & Conglomerate',
    currentPrice: 2840.50,
    previousClose: 2825.00,
    change: 15.50,
    changePercent: 0.55,
    dayHigh: 2865.00,
    dayLow: 2818.20,
    volume: 1245000,
    volatility: 0.014,
    beta: 0.95,
    candles: generateInitialCandles(2750, 45, 0.013)
  },
  {
    symbol: 'TCS',
    name: 'Tata Consultancy Services',
    sector: 'Information Tech',
    currentPrice: 4120.00,
    previousClose: 4150.00,
    change: -30.00,
    changePercent: -0.72,
    dayHigh: 4160.00,
    dayLow: 4095.50,
    volume: 840000,
    volatility: 0.012,
    beta: 0.82,
    candles: generateInitialCandles(4050, 45, 0.012)
  },
  {
    symbol: 'HDFCBANK',
    name: 'HDFC Bank Ltd',
    sector: 'Banking & Financials',
    currentPrice: 1680.25,
    previousClose: 1665.10,
    change: 15.15,
    changePercent: 0.91,
    dayHigh: 1692.00,
    dayLow: 1662.00,
    volume: 3200000,
    volatility: 0.016,
    beta: 1.10,
    candles: generateInitialCandles(1620, 45, 0.015)
  },
  {
    symbol: 'INFY',
    name: 'Infosys Ltd',
    sector: 'Information Tech',
    currentPrice: 1855.00,
    previousClose: 1840.00,
    change: 15.00,
    changePercent: 0.82,
    dayHigh: 1870.00,
    dayLow: 1835.00,
    volume: 1890000,
    volatility: 0.018,
    beta: 1.05,
    candles: generateInitialCandles(1790, 45, 0.016)
  },
  {
    symbol: 'TATAMOTORS',
    name: 'Tata Motors Passenger Ltd',
    sector: 'Automobile',
    currentPrice: 940.80,
    previousClose: 965.00,
    change: -24.20,
    changePercent: -2.51,
    dayHigh: 970.00,
    dayLow: 935.50,
    volume: 4500000,
    volatility: 0.025,
    beta: 1.45,
    candles: generateInitialCandles(980, 45, 0.024)
  },
  {
    symbol: 'ZOMATO',
    name: 'Zomato Consumer Tech',
    sector: 'Consumer Services / Tech',
    currentPrice: 245.50,
    previousClose: 236.20,
    change: 9.30,
    changePercent: 3.94,
    dayHigh: 249.00,
    dayLow: 235.00,
    volume: 11200000,
    volatility: 0.038,
    beta: 1.85,
    candles: generateInitialCandles(210, 45, 0.035)
  }
];

// Transaction fee rate: 0.05% brokerage/exchange fee + simulated 0.025% STT (Total 0.075%)
export const FEE_RATE = 0.00075;
export const MIN_FEE = 15; // minimum transaction fee (INR)
