import { Lesson } from '../types/market';

export const LESSONS: Lesson[] = [
  {
    id: 'lesson-1',
    moduleIndex: 1,
    title: 'Market Fundamentals: What Really Moves Stock Prices?',
    category: 'Market Fundamentals',
    duration: '6 mins',
    summary: 'Demystify the mechanics of stock exchanges, bid-ask spreads, order books, and price discovery.',
    keyTakeaways: [
      'A stock price is simply the last agreed transaction price between a buyer and a seller.',
      'Prices move when order flow becomes imbalanced — more aggressive market buyers push prices up.',
      'Liquidity matters: high liquidity means tight bid-ask spreads and minimal slippage.'
    ],
    content: `
### What is the Stock Market?
At its core, a stock market is an auction mechanism. When a company issues shares, it sells fractional ownership of its future cash flows, assets, and growth potential.

#### The Order Book & Bid-Ask Spread
In modern electronic exchanges (like NSE, BSE, NASDAQ), market participants place orders into an **Order Book**:
- **Bid (Buy Orders):** The highest price buyers are willing to pay.
- **Ask / Offer (Sell Orders):** The lowest price sellers are willing to accept.
- **The Spread:** The difference between the highest bid and lowest ask. In liquid bluechip stocks (e.g. Reliance, TCS), this spread is often just a few paise. In illiquid smallcaps, a wide spread penalizes instant execution.

#### Why Do Prices Move?
News, earnings reports, interest rates, and macro sentiment influence participants' expectations. If buyers believe tomorrow's earnings will beat forecasts, they don't wait on passive limit bids — they place aggressive **Market Orders**, chewing through the sellers on the order book and lifting the price.
    `,
    quiz: [
      {
        id: 'q1-1',
        question: 'What happens when aggressive buyers flood the market with large Market Buy orders?',
        options: [
          'The price stays flat until end of day',
          'They consume available sell orders at the ask, driving the current price upward',
          'The exchange automatically halts trading permanently',
          'Brokerage fees become zero'
        ],
        correctAnswer: 1,
        explanation: 'Market orders demand immediate execution and take liquidity from the lowest available asks, driving the quoted price higher.'
      },
      {
        id: 'q1-2',
        question: 'Why is a tight bid-ask spread advantageous for active retail traders?',
        options: [
          'It guarantees profits on every single trade',
          'It eliminates taxes and exchange charges',
          'It minimizes transaction friction and immediate slippage upon entering a trade',
          'It prevents stock prices from ever falling'
        ],
        correctAnswer: 2,
        explanation: 'A tight spread ensures you do not lose significant percentage value just crossing the spread to enter or exit.'
      }
    ]
  },
  {
    id: 'lesson-2',
    moduleIndex: 2,
    title: 'Understanding Candlesticks & Price Action',
    category: 'Technical Analysis',
    duration: '8 mins',
    summary: 'Master green vs red candlesticks, wicks, support/resistance, and volume confirmation.',
    keyTakeaways: [
      'Each candlestick captures 4 vital prices: Open, High, Low, and Close (OHLC).',
      'Long upper wicks indicate seller rejection; long lower wicks signal buyer absorption.',
      'A breakout without volume is often a "bull trap" or fakeout.'
    ],
    content: `
### Anatomical Breakdown of a Candlestick
Candlestick charts summarize market psychology over a defined interval (e.g., 1 Day or 5 Minutes).

- **Real Body:** The distance between the Open and the Close.
  - **Green (Bullish):** Close > Open (buyers controlled the net session).
  - **Red (Bearish):** Close < Open (sellers pushed price lower).
- **Upper Wick (Shadow):** The highest point reached before sellers pushed it back down.
- **Lower Wick (Shadow):** The lowest point reached before buyers stepped in.

#### Key Candlestick Signposts:
1. **Doji:** Open and Close are almost identical. Represents indecision and equilibrium between bulls and bears.
2. **Hammer / Pin Bar:** Small body at the top with a long lower wick. Demonstrates that bears attempted to crash the price, but bulls aggressively bought the dip.
3. **Engulfing Bar:** A large candle body that completely covers the preceding candle's body, signaling a potent shift in momentum.
    `,
    quiz: [
      {
        id: 'q2-1',
        question: 'If a daily candle shows a very long upper wick and closes near its low, what does this indicate?',
        options: [
          'Buyers maintained dominant control all day',
          'Sellers rejected higher prices and pushed the market back down from intraday highs',
          'Trading volume was zero',
          'A guaranteed split will happen tomorrow'
        ],
        correctAnswer: 1,
        explanation: 'A long upper shadow reflects intraday exhaustion: buyers attempted to drive price up, but sellers overwhelmed them and rejected that higher level.'
      }
    ]
  },
  {
    id: 'lesson-3',
    moduleIndex: 3,
    title: 'Order Types: Market vs. Limit vs. Stop-Loss',
    category: 'Trading Fundamentals',
    duration: '7 mins',
    summary: 'Understand when to prioritize speed of execution versus certainty of execution price.',
    keyTakeaways: [
      'Market Orders prioritize SPEED over price certainty.',
      'Limit Orders guarantee your price (or better) but risk not getting filled.',
      'Stop-Loss orders are non-negotiable tools to protect against catastrophic drawdown.'
    ],
    content: `
### Choosing the Right Order Type
Execution errors cost beginners thousands before they even understand what happened.

#### 1. Market Order
- **Action:** "Buy / Sell this right now at whatever price the current book offers."
- **Benefit:** Instant execution.
- **Risk:** In fast-moving or volatile markets, slippage can result in fills far worse than the last quoted price.

#### 2. Limit Order
- **Action:** "Buy only at ₹1,500 or lower" / "Sell only at ₹1,550 or higher".
- **Benefit:** Complete control over your entry price.
- **Risk:** If the market rallies away without dipping to your price, your order remains unfilled.

#### 3. Stop-Loss & Take-Profit Orders
- **Stop-Loss (SL):** An automated safety net. If you buy at ₹1,000 and place SL at ₹950, the system automatically exits if the price drops to ₹950, capping your loss at 5%.
- **Take-Profit (TP):** Pre-programmed exit to lock in gains once your price target is achieved, removing greed from the equation.
    `,
    quiz: [
      {
        id: 'q3-1',
        question: 'Why should a beginner avoid large Market Orders during earnings announcements or market open volatility?',
        options: [
          'Exchanges do not accept market orders',
          'Slippage can cause your fill price to be substantially worse than the price on your screen',
          'Brokers will lock your account',
          'Market orders take 3 business days to execute'
        ],
        correctAnswer: 1,
        explanation: 'High volatility and widening spreads mean market orders can get filled at unfavorable extremes through slippage.'
      }
    ]
  },
  {
    id: 'lesson-4',
    moduleIndex: 4,
    title: 'The Golden Rule: Risk Management & Capital Preservation',
    category: 'Risk Management',
    duration: '10 mins',
    summary: 'Why position sizing and the 1-2% risk rule separate professionals from blown accounts.',
    keyTakeaways: [
      'Never risk more than 1% to 2% of your total account capital on a single trade.',
      'Risk/Reward Ratio (RRR) should ideally be 1:2 or better.',
      'Recovering from a 50% loss requires a 100% gain just to break even.'
    ],
    content: `
### The Asymmetry of Losses
Most beginners believe that if they lose 20%, they only need a 20% gain to get back. **This is mathematically false.**

| Capital Lost | Gain Required to Break Even |
| :--- | :--- |
| **10%** | +11.1% |
| **20%** | +25.0% |
| **30%** | +42.8% |
| **50%** | **+100.0%** |
| **75%** | **+300.0%** |

#### The 1% Rule Explained
If your portfolio is ₹1,00,000, risking 1% means you do not let any single trade lose more than **₹1,000**.
If your entry on a stock is ₹500 and your Stop-Loss is at ₹480 (₹20 risk per share):
- Maximum Shares = Max Loss / Risk Per Share = ₹1,000 / ₹20 = **50 shares**.
Position sizing is determined by your risk, NOT by arbitrary gut feeling!
    `,
    quiz: [
      {
        id: 'q4-1',
        question: 'If you start with ₹1,00,000 and suffer a 50% loss down to ₹50,000, what percentage return must you achieve on the remaining capital to return to ₹1,00,000?',
        options: [
          '50%',
          '75%',
          '100%',
          '150%'
        ],
        correctAnswer: 2,
        explanation: 'To grow ₹50,000 back to ₹1,00,000 requires doubling your money, which is a +100% gain.'
      }
    ]
  },
  {
    id: 'lesson-5',
    moduleIndex: 5,
    title: 'Trading Psychology: Conquering FOMO, Revenge & Panic',
    category: 'Trading Psychology',
    duration: '8 mins',
    summary: 'Understand the biological fight-or-flight triggers that wreck trader decision-making.',
    keyTakeaways: [
      'FOMO (Fear Of Missing Out) leads traders to buy at tops after parabolic moves.',
      'Revenge trading happens after a loss when emotional ego tries to "win back" money.',
      'A trading plan removes emotion by setting rules before the trade is executed.'
    ],
    content: `
### The Emotional Cycle of a Trader
Human brains evolved to survive physical danger, not to trade probabilistic financial markets.

1. **Greed & Euphoria (Buying the Top):**
   When a stock surges 15% in two days, social media brags and news hype peak. The beginner fears missing out (FOMO) and buys at the exact moment institutional smart money is distributing to them.

2. **Denial & "It Will Come Back":**
   When the stock turns down, instead of cutting the loss at a stop-loss, the beginner changes their mindset: *"I'm not a trader anymore, I'm a long-term investor in this stock."*

3. **Panic & Capitulation:**
   The stock drops 35%. The mental pain becomes unbearable. The beginner sells at the lowest tick out of sheer panic, just before the stock stabilizes.

4. **Revenge Trading:**
   Frustrated by the loss, the trader immediately sizes up 3x on an ultra-risky asset to "make it back in one shot" — often wiping out their remaining balance.
    `,
    quiz: [
      {
        id: 'q5-1',
        question: 'What is the classic symptom of "Revenge Trading"?',
        options: [
          'Taking a walk to calm down after a loss',
          'Immediately taking larger, undisciplined trades to quickly recover lost capital',
          'Reading educational material',
          'Lowering position sizes after experiencing volatility'
        ],
        correctAnswer: 1,
        explanation: 'Revenge trading is an emotional response where a trader doubles down without a setup to recover wounded pride and lost money.'
      }
    ]
  },
  {
    id: 'lesson-6',
    moduleIndex: 6,
    title: 'Advanced Market Regimes: Bull, Bear, and Volatility Shocks',
    category: 'Advanced Scenarios',
    duration: '9 mins',
    summary: 'Adapt your strategy to different market regimes instead of using a one-size-fits-all approach.',
    keyTakeaways: [
      'What works in a roaring bull market (buying every dip) causes total ruin in a sustained bear market.',
      'Volatility spikes (high VIX) require cutting position sizes in half to account for wider price swings.',
      'Sideways markets punish momentum breakout traders with whipsaws.'
    ],
    content: `
### Recognizing Market Regimes

#### 1. Bull Momentum
Characterized by consistent higher-highs and higher-lows, strong sector rotation, and dips being bought quickly near 20-day moving averages.
- **Best Strategy:** Trend following, trailing stop-losses, letting winners run.

#### 2. Bear Market & Liquidity Traps
Characterized by lower-lows, fierce short-covering "bear market rallies" that trap retail dip buyers, followed by fresh lows.
- **Best Strategy:** Cash preservation, defensive positioning, tight risk limits.

#### 3. High Volatility Whipsaw (Earnings / Macro News)
Sudden spikes in both directions. Wide spreads and rapid moves can trigger stop-losses repeatedly.
- **Rule of Thumb:** Reduce position sizing by 50% or more. If your normal trade size is 100 shares, trade 30-50 shares so wide swings don't exceed your risk budget.
    `,
    quiz: [
      {
        id: 'q6-1',
        question: 'When market volatility doubles unexpectedly, what is the professional risk-adjustment to make?',
        options: [
          'Double your trade size to make double profits',
          'Reduce position size by roughly half to maintain constant rupee risk against wider price swings',
          'Remove all stop-losses so you do not get stopped out',
          'Borrow maximum leverage'
        ],
        correctAnswer: 1,
        explanation: 'When price swings double in magnitude, cutting position sizes preserves your risk percentage so individual swings don\'t inflict catastrophic losses.'
      }
    ]
  }
];
