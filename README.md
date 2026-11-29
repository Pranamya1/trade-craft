# TradeCraft — Interactive Stock Market Simulation & Financial Learning Platform

**TradeCraft** is an educational stock market simulation platform designed to help beginners master financial markets without risking real money.

> **Core Philosophy:** *Learn the market. Practice without risk. Understand your decisions.*

---

## 🚀 Key Architectural Pillars

### 1. Deterministic Trading Engine (`src/engine/TradingEngine.ts`)
- **Strict Mathematical Accuracy:** All portfolio balances, cost basis averaging, transaction charges (STT, brokerage, exchange fees), and realized/unrealized P&L calculations run through pure mathematical routines.
- **Order Types Supported:**
  - **Market Orders:** Instant execution with simulated spread & slippage.
  - **Limit Orders:** Controlled price entries with order book simulation.
  - **Risk Brackets:** Automated Stop-Loss (SL) and Take-Profit (TP) protections.

### 2. Market Simulation & Regime Engine (`src/engine/MarketSimulationEngine.ts`)
- **Geometric Brownian Motion & Trend Drift:** Simulates realistic stochastic candle generation with volatility parameters.
- **Dynamic Regimes Supported:**
  - 🚀 **Bull Trend:** Sustained higher-highs and higher-lows with dip buying.
  - 📉 **Bear Market:** Lower lows and deceptive bull traps.
  - 💥 **Flash Crash / Black Swan:** Severe macro drops and liquidity evaporation.
  - ⚡ **High Volatility Whipsaw:** Wide intraday ranges for stress testing risk sizing.
  - ↔️ **Sideways Consolidation:** Range-bound chop that punishes overtrading.
  - 🎯 **Earnings Breakout:** Gap-up events with volatility expansion.
- **Replay & Fast-Forward:** Step forward candle-by-candle (1D) or fast-forward (+5D) to evaluate trades over time.

### 3. Signature Feature: AI Tutor Slide-In Drawer (`src/engine/AITutorEngine.ts` & `src/components/TutorDrawer.tsx`)
- **Non-Judgmental, Educational Guidance:** Analyzes executed trades against systematic trading principles:
  - Detects **Excessive Concentration Risk** (>40% capital in a single stock).
  - Flags **Unprotected High-Beta Positions** (lack of stop-loss).
  - Rewards **Asymmetric Risk/Reward Ratios** (1:2 or better).
  - Intervenes on **Revenge Trading** patterns (rapid sequential orders following realized losses).
  - Objectively explains losing trades as a normal cost of business when discipline was preserved.

### 4. Interactive Learning Curriculum (`src/data/lessons.ts` & `src/components/LearningModule.tsx`)
6 structured progressive modules with interactive quizzes and immediate feedback:
1. **Market Fundamentals:** How order books, bid-ask spreads, and price discovery work.
2. **Understanding Charts & Price Action:** Candlestick anatomy, wicks, volume confirmation, and trends.
3. **Trading Fundamentals:** Order types (Market vs. Limit vs. Stop-Loss) and slippage.
4. **Risk Management:** The 1-2% risk rule, asymmetric losses, and position sizing math.
5. **Trading Psychology:** Conquering FOMO, revenge trading, and panic selling.
6. **Advanced Market Scenarios:** Adapting strategies to changing market regimes.

### 5. Performance & Discipline Analytics (`src/components/AnalyticsDashboard.tsx`)
- Real-time Equity and Realized / Unrealized P&L.
- Win-Rate & Won/Lost ratio tracking.
- Capital allocation breakdown (Invested vs. Cash Reserve).
- Complete immutable order execution audit trail.

---

## 🛠️ Tech Stack
- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Build Tool:** Vite 6
- **Architecture:** Zero-external-brokerage dependency; client-side persistent simulation.

---

## 💻 Running the Platform Locally

To launch the development server:
```bash
npm run dev
```

To build for production:
```bash
npm run build
```
