import { ScenarioDefinition } from '../types/market';

export const MARKET_SCENARIOS: ScenarioDefinition[] = [
  {
    id: 'SCENARIO_BULL_RALLY',
    title: 'The Great Bull Momentum (2020 Recovery)',
    regime: 'BULL',
    description: 'Post-liquidity surge where strong balance sheet stocks rally consecutively. Can you ride trends without FOMO?',
    story: 'Interest rates were slashed and foreign inflows are pouring into Bluechips. Reliance & IT show steady higher-high patterns.',
    targetSymbol: 'RELIANCE',
    initialPrice: 2840,
    trendDrift: 0.006,
    volatilityScale: 1.0,
    durationCandles: 20,
    lessonObjective: 'Practice trailing stop-losses to let winners run instead of cutting profits after 1% gain.'
  },
  {
    id: 'SCENARIO_FLASH_CRASH',
    title: 'Macro Shock & Panic Selling (Bear Crash)',
    regime: 'CRASH',
    description: 'Sudden geopolitical tension or unexpected rate hike triggers aggressive selling across banks.',
    story: 'Heavy institutional exit causes wide spreads and circuit tests. Will you panic sell at the absolute bottom or adhere to predefined risk?',
    targetSymbol: 'HDFCBANK',
    initialPrice: 1680,
    trendDrift: -0.018,
    volatilityScale: 2.5,
    durationCandles: 15,
    lessonObjective: 'Understand how unhedged exposure destroys capital. Stop-losses are your only parachute.'
  },
  {
    id: 'SCENARIO_EARNINGS_WHIPSAW',
    title: 'Earnings Roulette & High Volatility',
    regime: 'EARNINGS_BREAKOUT',
    description: 'Tech major Zomato / Tata Motors prepares for quarterly earnings. Implied volatility spikes with violent swings.',
    story: 'Retail traders gamble on earnings announcements. Spreads widen and violent intraday gaps test your emotional tolerance.',
    targetSymbol: 'ZOMATO',
    initialPrice: 245,
    trendDrift: 0.015,
    volatilityScale: 3.2,
    durationCandles: 15,
    lessonObjective: 'Learn why trading right before binary earnings events has poor risk/reward compared to waiting for confirmation.'
  },
  {
    id: 'SCENARIO_CHOPPY_RANGE',
    title: 'The Sideways Chop (Trader Graveyard)',
    regime: 'SIDEWAYS',
    description: 'Stock trades in a tight consolidation box for weeks. Breakout buyers get trapped repeatedly.',
    story: 'Low institutional volume leads to false breakouts and frequent stop-outs for impatient traders overtrading.',
    targetSymbol: 'TCS',
    initialPrice: 4120,
    trendDrift: 0.0001,
    volatilityScale: 0.7,
    durationCandles: 25,
    lessonObjective: 'Identify range boundaries. Overtrading in sideways markets drains capital via fees and death by a thousand cuts.'
  }
];
