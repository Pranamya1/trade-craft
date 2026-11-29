export interface UserProfile {
  id: string;
  name: string;
  email: string;
  experienceLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  primaryGoal: 'LEARN_BASICS' | 'TEST_STRATEGIES' | 'RISK_MANAGEMENT' | 'CURB_EMOTIONS';
  riskTolerance: 'CONSERVATIVE' | 'MODERATE' | 'AGGRESSIVE';
  startingBalance: number;
  avatarSeed?: string;
  createdAt: number;
  hasCompletedOnboarding: boolean;
}

export type OrderType = 'MARKET' | 'LIMIT';
export type OrderSide = 'BUY' | 'SELL';
export type OrderStatus = 'PENDING' | 'EXECUTED' | 'CANCELLED' | 'REJECTED';

export type MarketRegime = 
  | 'BULL' 
  | 'BEAR' 
  | 'CRASH' 
  | 'HIGH_VOLATILITY' 
  | 'SIDEWAYS' 
  | 'EARNINGS_BREAKOUT';

export interface Candle {
  time: string; // YYYY-MM-DD or timestamp
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface StockQuote {
  symbol: string;
  name: string;
  sector: string;
  currentPrice: number;
  previousClose: number;
  change: number;
  changePercent: number;
  dayHigh: number;
  dayLow: number;
  volume: number;
  volatility: number; // e.g. 0.02 is 2% daily standard deviation
  beta: number;
  candles: Candle[];
}

export interface Order {
  id: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  limitPrice?: number;
  stopLoss?: number;
  takeProfit?: number;
  status: OrderStatus;
  createdAt: number;
  executedAt?: number;
  executionPrice?: number;
  fees: number;
  notes?: string;
}

export interface Position {
  symbol: string;
  quantity: number;
  averageBuyPrice: number;
  currentPrice: number;
  unrealizedPnL: number;
  unrealizedPnLPercent: number;
  stopLoss?: number;
  takeProfit?: number;
}

export interface TradeHistoryItem {
  id: string;
  symbol: string;
  side: OrderSide;
  quantity: number;
  price: number;
  timestamp: number;
  orderType: OrderType;
  fees: number;
  realizedPnL?: number;
  hasStopLoss?: boolean;
  notes?: string;
  scenarioId?: string;
}

export interface Portfolio {
  cash: number;
  startingBalance: number;
  positions: Record<string, Position>;
  pendingOrders?: Order[];
  tradeHistory: TradeHistoryItem[];
  realizedPnL: number;
  totalFeesPaid: number;
  dailySnapshots: {
    timestamp: number;
    equity: number;
    cash: number;
  }[];
}

export interface TutorAdvice {
  id: string;
  title: string;
  message: string;
  category: 'RISK_MANAGEMENT' | 'EXECUTION' | 'PSYCHOLOGY' | 'MOMENTUM' | 'PORTFOLIO_DIVERSITY';
  severity: 'info' | 'warning' | 'alert' | 'success';
  timestamp: number;
  metrics?: {
    riskPercent?: number;
    suggestedStopLoss?: number;
    concentrationPercent?: number;
  };
  triggerContext?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  moduleIndex: number;
  title: string;
  duration: string;
  category: string;
  summary: string;
  content: string; // rich markdown / structured explanation
  keyTakeaways: string[];
  interactivePrompt?: string;
  quiz?: QuizQuestion[];
}

export interface ScenarioDefinition {
  id: string;
  title: string;
  regime: MarketRegime;
  description: string;
  story: string;
  targetSymbol: string;
  initialPrice: number;
  trendDrift: number; // positive or negative drift per step
  volatilityScale: number;
  durationCandles: number;
  lessonObjective: string;
}
