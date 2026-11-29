import { Portfolio, StockQuote, TutorAdvice, TradeHistoryItem } from '../types/market';
import { TradingEngine } from './TradingEngine';

export class AITutorEngine {
  /**
   * Evaluates a trade immediately upon execution to identify learning moments.
   * Core principle: "Deterministic trading engine calculates facts; AI explains them in plain English.
   * Explains mistakes/risks objectively without labeling every losing trade as bad."
   */
  static analyzeTradeExecution(
    trade: TradeHistoryItem,
    portfolio: Portfolio,
    stock: StockQuote,
    stopLoss?: number,
    takeProfit?: number
  ): TutorAdvice | null {
    const totalEquity = TradingEngine.getPortfolioEquity(portfolio);
    const tradeValue = trade.quantity * trade.price;
    const portfolioAllocation = (tradeValue / totalEquity) * 100;

    // 1. Extreme Concentration Risk Check (>40% in single instrument)
    if (portfolioAllocation > 40 && trade.side === 'BUY') {
      return {
        id: 'ADVICE-' + Date.now(),
        title: 'Capital Concentration Risk Alert',
        category: 'PORTFOLIO_DIVERSITY',
        severity: 'warning',
        timestamp: Date.now(),
        message: `You allocated ${portfolioAllocation.toFixed(1)}% (₹${tradeValue.toLocaleString('en-IN')}) of your total equity into a single position (${trade.symbol}). Even if your thesis is strong, a single unexpected earnings miss or macro gap could inflict major portfolio drawdown. Consider limiting individual positions to 10-20% of capital.`,
        metrics: {
          concentrationPercent: portfolioAllocation
        },
        triggerContext: `Bought ${trade.quantity} shares of ${trade.symbol} (${portfolioAllocation.toFixed(1)}% of portfolio)`
      };
    }

    // 2. Unprotected Trade Warning (No Stop Loss on volatile instruments)
    if (trade.side === 'BUY' && !stopLoss && stock.volatility >= 0.02) {
      const suggestedSL = Math.round((trade.price * 0.95) * 100) / 100;
      return {
        id: 'ADVICE-' + Date.now(),
        title: 'Unprotected High-Beta Entry',
        category: 'RISK_MANAGEMENT',
        severity: 'warning',
        timestamp: Date.now(),
        message: `${stock.symbol} exhibits above-average daily volatility (${(stock.volatility * 100).toFixed(1)}%). Entering without a predefined Stop-Loss leaves you vulnerable to emotional decision-making if the market moves against you. A conservative 5% stop at ₹${suggestedSL} caps downside risk.`,
        metrics: {
          suggestedStopLoss: suggestedSL
        },
        triggerContext: `Bought ${stock.symbol} without stop-loss`
      };
    }

    // 3. Disciplined Risk-to-Reward Ratio Recognition
    if (trade.side === 'BUY' && stopLoss && takeProfit) {
      const riskPerShare = trade.price - stopLoss;
      const rewardPerShare = takeProfit - trade.price;
      const rrr = rewardPerShare / (riskPerShare || 1);

      if (rrr >= 2.0 && riskPerShare > 0) {
        return {
          id: 'ADVICE-' + Date.now(),
          title: 'Exemplary Risk/Reward Setup',
          category: 'RISK_MANAGEMENT',
          severity: 'success',
          timestamp: Date.now(),
          message: `Great trade construction! Your risk-to-reward ratio is 1:${rrr.toFixed(1)} (Risking ₹${riskPerShare.toFixed(1)} to make ₹${rewardPerShare.toFixed(1)}). Even with a 40% win-rate, this mathematical asymmetry ensures long-term positive expectancy.`,
          metrics: {
            riskPercent: (riskPerShare / trade.price) * 100
          },
          triggerContext: `1:${rrr.toFixed(1)} RRR bracket order executed`
        };
      }
    }

    // 4. Revenge Trading / Rapid Overtrading Detection
    const recentTrades = portfolio.tradeHistory.slice(0, 5);
    if (recentTrades.length >= 3) {
      const timeSpanMinutes = (recentTrades[0].timestamp - recentTrades[recentTrades.length - 1].timestamp) / 60000;
      const hasRecentLoss = recentTrades.some(t => t.realizedPnL !== undefined && t.realizedPnL < -500);

      if (timeSpanMinutes < 5 && hasRecentLoss) {
        return {
          id: 'ADVICE-' + Date.now(),
          title: 'Potential Revenge Trading Pattern Detected',
          category: 'PSYCHOLOGY',
          severity: 'alert',
          timestamp: Date.now(),
          message: `You executed ${recentTrades.length} trades within ${timeSpanMinutes.toFixed(1)} minutes immediately following a losing trade. Subconscious ego often seeks immediate redemption. Step back, breathe, and verify whether this trade matches your systematic rules rather than impulsive recouping.`,
          triggerContext: 'Rapid sequential orders following a realized loss'
        };
      }
    }

    // 5. Normal Good Execution
    if (trade.side === 'BUY') {
      return {
        id: 'ADVICE-' + Date.now(),
        title: 'Order Executed: Process Verification',
        category: 'EXECUTION',
        severity: 'info',
        timestamp: Date.now(),
        message: `Filled ${trade.quantity} shares of ${trade.symbol} at ₹${trade.price.toFixed(2)}. Remember: a trade's quality is determined by following your trading plan and risk rules, not purely by whether it happens to be green tomorrow.`,
        triggerContext: `Filled ${trade.quantity} ${trade.symbol}`
      };
    }

    return null;
  }

  /**
   * Analyzes a closed trade (realized loss or gain).
   * Crucial instruction requirement: "Explains mistakes/risks objectively without labeling every losing trade as bad."
   */
  static analyzeTradeExit(
    trade: TradeHistoryItem,
    portfolio: Portfolio
  ): TutorAdvice {
    const pnl = trade.realizedPnL ?? 0;

    if (pnl < 0) {
      const lossAmount = Math.abs(pnl);
      return {
        id: 'ADVICE-' + Date.now(),
        title: 'Controlled Loss Analysis: Process over Outcome',
        category: 'PSYCHOLOGY',
        severity: 'info',
        timestamp: Date.now(),
        message: `This trade resulted in a realized loss of -₹${lossAmount.toLocaleString('en-IN')}. Losing trades are an inevitable cost of doing business in financial markets, just like rent in a retail shop. If you exited at your predefined stop-loss, this was a successful execution of risk discipline, not a failure.`,
        triggerContext: `Closed position with -₹${lossAmount.toLocaleString('en-IN')} loss`
      };
    } else {
      return {
        id: 'ADVICE-' + Date.now(),
        title: 'Realized Profit: Stay Grounded',
        category: 'EXECUTION',
        severity: 'success',
        timestamp: Date.now(),
        message: `Congratulations on booking +₹${pnl.toLocaleString('en-IN')}! Resisting greed and locking in target gains prevents round-tripping winning trades back into losses. Maintain your discipline for the next setup.`,
        triggerContext: `Closed position with +₹${pnl.toLocaleString('en-IN')} gain`
      };
    }
  }

  /**
   * Evaluates open positions as simulated time advances (Play / +1D / +5D).
   * Pops out coaching when time fast-forwarding reveals the consequence of a risky decision
   * (e.g., holding without a stop-loss during a drop, or oversized concentration drawdown).
   */
  static analyzeTimeProgression(
    portfolio: Portfolio,
    quotes: Record<string, StockQuote>,
    alreadyAlertedKeys: Set<string>
  ): { advice: TutorAdvice; alertKey: string } | null {
    const totalEquity = TradingEngine.getPortfolioEquity(portfolio);
    const positions = Object.values(portfolio.positions);

    for (const pos of positions) {
      const stock = quotes[pos.symbol];
      if (!stock) continue;

      const positionValue = pos.quantity * pos.currentPrice;
      const allocationPct = totalEquity > 0 ? (positionValue / totalEquity) * 100 : 0;

      // 1. Unprotected position suffering a >= 4% drawdown as time moved forward
      const noStopKey = `NO_SL_DROP_${pos.symbol}`;
      if (!pos.stopLoss && pos.unrealizedPnLPercent <= -4 && !alreadyAlertedKeys.has(noStopKey)) {
        const suggestedSL = Math.round(pos.averageBuyPrice * 0.95 * 100) / 100;
        return {
          alertKey: noStopKey,
          advice: {
            id: 'ADVICE-' + Date.now() + '-' + pos.symbol,
            title: `Time-Lapse Warning: Unprotected ${pos.symbol} Drop`,
            category: 'RISK_MANAGEMENT',
            severity: 'alert',
            timestamp: Date.now(),
            message: `As market time fast-forwarded, ${pos.symbol} fell ${Math.abs(pos.unrealizedPnLPercent).toFixed(1)}% (unrealized loss: -₹${Math.abs(pos.unrealizedPnL).toLocaleString('en-IN', { maximumFractionDigits: 0 })}). Because you entered without a Stop-Loss, there is no automatic safety net—turning a small dip into a heavy drawdown. A 5% stop at ₹${suggestedSL} would have capped this loss.`,
            metrics: {
              suggestedStopLoss: suggestedSL,
              concentrationPercent: allocationPct
            },
            triggerContext: `${pos.symbol} down ${Math.abs(pos.unrealizedPnLPercent).toFixed(1)}% without Stop-Loss`
          }
        };
      }

      // 2. Over-concentrated position (>35% of equity) taking a >= 2.5% hit
      const concKey = `CONC_DROP_${pos.symbol}`;
      if (allocationPct > 35 && pos.unrealizedPnLPercent <= -2.5 && !alreadyAlertedKeys.has(concKey)) {
        return {
          alertKey: concKey,
          advice: {
            id: 'ADVICE-' + Date.now() + '-' + pos.symbol,
            title: `Concentration Impact on ${pos.symbol}`,
            category: 'PORTFOLIO_DIVERSITY',
            severity: 'warning',
            timestamp: Date.now(),
            message: `Fast-forwarding showed why position sizing matters: ${pos.symbol} makes up ${allocationPct.toFixed(1)}% of your portfolio, so its ${Math.abs(pos.unrealizedPnLPercent).toFixed(1)}% dip dragged your entire account down by -₹${Math.abs(pos.unrealizedPnL).toLocaleString('en-IN', { maximumFractionDigits: 0 })}. Keeping single bets under 20% prevents one stock from dictating your portfolio.`,
            metrics: {
              concentrationPercent: allocationPct
            },
            triggerContext: `${allocationPct.toFixed(1)}% allocation dropped ${Math.abs(pos.unrealizedPnLPercent).toFixed(1)}%`
          }
        };
      }
    }

    return null;
  }
}
