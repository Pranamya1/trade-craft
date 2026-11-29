import { Portfolio, Order, TradeHistoryItem, StockQuote, Position } from '../types/market';
import { FEE_RATE, MIN_FEE } from '../data/initialStocks';

export class TradingEngine {
  /**
   * Hard mathematical calculation for order execution fees.
   * STT + Brokerage + Exchange turnover charge simulation.
   */
  static calculateFees(grossValue: number): number {
    return Math.max(MIN_FEE, Math.round(grossValue * FEE_RATE * 100) / 100);
  }

  /**
   * Deterministically validates whether a user can execute a BUY order.
   */
  static validateBuy(
    portfolio: Portfolio,
    symbol: string,
    quantity: number,
    executionPrice: number
  ): { valid: boolean; reason?: string; requiredFunds: number; fees: number } {
    if (quantity <= 0 || !Number.isInteger(quantity)) {
      return { valid: false, reason: 'Quantity must be a positive whole integer.', requiredFunds: 0, fees: 0 };
    }
    const grossCost = quantity * executionPrice;
    const fees = this.calculateFees(grossCost);
    const requiredFunds = grossCost + fees;

    if (portfolio.cash < requiredFunds) {
      return {
        valid: false,
        reason: `Insufficient cash. Need ₹${requiredFunds.toLocaleString('en-IN', { maximumFractionDigits: 2 })}, but balance is ₹${portfolio.cash.toLocaleString('en-IN', { maximumFractionDigits: 2 })}.`,
        requiredFunds,
        fees
      };
    }

    return { valid: true, requiredFunds, fees };
  }

  /**
   * Deterministically validates whether a user can execute a SELL order.
   */
  static validateSell(
    portfolio: Portfolio,
    symbol: string,
    quantity: number
  ): { valid: boolean; reason?: string; availableQty: number } {
    if (quantity <= 0 || !Number.isInteger(quantity)) {
      return { valid: false, reason: 'Quantity must be a positive whole integer.', availableQty: 0 };
    }
    const currentPosition = portfolio.positions[symbol];
    const availableQty = currentPosition ? currentPosition.quantity : 0;

    if (availableQty < quantity) {
      return {
        valid: false,
        reason: `Cannot sell ${quantity} shares of ${symbol}. You only hold ${availableQty} shares.`,
        availableQty
      };
    }

    return { valid: true, availableQty };
  }

  /**
   * Executes a BUY transaction and updates portfolio state immutably.
   */
  static executeBuy(
    portfolio: Portfolio,
    order: {
      symbol: string;
      quantity: number;
      price: number;
      orderType: 'MARKET' | 'LIMIT';
      stopLoss?: number;
      takeProfit?: number;
    }
  ): { updatedPortfolio: Portfolio; trade: TradeHistoryItem } {
    const gross = order.quantity * order.price;
    const fees = this.calculateFees(gross);
    const totalDeduction = gross + fees;

    const existingPos = portfolio.positions[order.symbol];
    let newPos: Position;

    if (existingPos) {
      const newQty = existingPos.quantity + order.quantity;
      const totalCostBasis = (existingPos.quantity * existingPos.averageBuyPrice) + gross;
      const newAvgBuy = totalCostBasis / newQty;

      newPos = {
        symbol: order.symbol,
        quantity: newQty,
        averageBuyPrice: Math.round(newAvgBuy * 100) / 100,
        currentPrice: order.price,
        unrealizedPnL: Math.round(((order.price - newAvgBuy) * newQty) * 100) / 100,
        unrealizedPnLPercent: Math.round((((order.price - newAvgBuy) / newAvgBuy) * 100) * 100) / 100,
        stopLoss: order.stopLoss ?? existingPos.stopLoss,
        takeProfit: order.takeProfit ?? existingPos.takeProfit
      };
    } else {
      newPos = {
        symbol: order.symbol,
        quantity: order.quantity,
        averageBuyPrice: order.price,
        currentPrice: order.price,
        unrealizedPnL: 0,
        unrealizedPnLPercent: 0,
        stopLoss: order.stopLoss,
        takeProfit: order.takeProfit
      };
    }

    const trade: TradeHistoryItem = {
      id: 'TRD-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      symbol: order.symbol,
      side: 'BUY',
      quantity: order.quantity,
      price: order.price,
      timestamp: Date.now(),
      orderType: order.orderType,
      fees,
      hasStopLoss: order.stopLoss !== undefined && order.stopLoss > 0
    };

    const newPositions = {
      ...portfolio.positions,
      [order.symbol]: newPos
    };

    const updatedPortfolio: Portfolio = {
      ...portfolio,
      cash: Math.round((portfolio.cash - totalDeduction) * 100) / 100,
      positions: newPositions,
      totalFeesPaid: Math.round((portfolio.totalFeesPaid + fees) * 100) / 100,
      tradeHistory: [trade, ...portfolio.tradeHistory]
    };

    return { updatedPortfolio, trade };
  }

  /**
   * Executes a SELL transaction and realizes P&L.
   */
  static executeSell(
    portfolio: Portfolio,
    order: {
      symbol: string;
      quantity: number;
      price: number;
      orderType: 'MARKET' | 'LIMIT';
    }
  ): { updatedPortfolio: Portfolio; trade: TradeHistoryItem } {
    const gross = order.quantity * order.price;
    const fees = this.calculateFees(gross);
    const netProceeds = gross - fees;

    const existingPos = portfolio.positions[order.symbol];
    if (!existingPos || existingPos.quantity < order.quantity) {
      throw new Error(`Insufficient shares of ${order.symbol} to sell.`);
    }

    const costBasisSold = order.quantity * existingPos.averageBuyPrice;
    const realizedPnL = Math.round((gross - costBasisSold - fees) * 100) / 100;
    const remainingQty = existingPos.quantity - order.quantity;

    const newPositions = { ...portfolio.positions };
    if (remainingQty === 0) {
      delete newPositions[order.symbol];
    } else {
      newPositions[order.symbol] = {
        ...existingPos,
        quantity: remainingQty,
        currentPrice: order.price,
        unrealizedPnL: Math.round(((order.price - existingPos.averageBuyPrice) * remainingQty) * 100) / 100,
        unrealizedPnLPercent: Math.round((((order.price - existingPos.averageBuyPrice) / existingPos.averageBuyPrice) * 100) * 100) / 100
      };
    }

    const trade: TradeHistoryItem = {
      id: 'TRD-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      symbol: order.symbol,
      side: 'SELL',
      quantity: order.quantity,
      price: order.price,
      timestamp: Date.now(),
      orderType: order.orderType,
      fees,
      realizedPnL
    };

    const updatedPortfolio: Portfolio = {
      ...portfolio,
      cash: Math.round((portfolio.cash + netProceeds) * 100) / 100,
      positions: newPositions,
      realizedPnL: Math.round((portfolio.realizedPnL + realizedPnL) * 100) / 100,
      totalFeesPaid: Math.round((portfolio.totalFeesPaid + fees) * 100) / 100,
      tradeHistory: [trade, ...portfolio.tradeHistory]
    };

    return { updatedPortfolio, trade };
  }

  /**
   * Recalculates unrealized PnL across all open positions with latest stock quotes.
   */
  static markToMarket(portfolio: Portfolio, quotes: Record<string, StockQuote>): Portfolio {
    let hasChanges = false;
    const updatedPositions: Record<string, Position> = {};

    for (const [sym, pos] of Object.entries(portfolio.positions)) {
      const quote = quotes[sym];
      if (quote) {
        const currentPrice = quote.currentPrice;
        const unrealizedPnL = Math.round(((currentPrice - pos.averageBuyPrice) * pos.quantity) * 100) / 100;
        const unrealizedPnLPercent = Math.round((((currentPrice - pos.averageBuyPrice) / pos.averageBuyPrice) * 100) * 100) / 100;

        updatedPositions[sym] = {
          ...pos,
          currentPrice,
          unrealizedPnL,
          unrealizedPnLPercent
        };
        hasChanges = true;
      } else {
        updatedPositions[sym] = pos;
      }
    }

    if (!hasChanges) return portfolio;

    return {
      ...portfolio,
      positions: updatedPositions
    };
  }

  /**
   * Calculate total portfolio equity (Cash + Total Position Market Value).
   */
  static getPortfolioEquity(portfolio: Portfolio): number {
    const positionsValue = Object.values(portfolio.positions).reduce(
      (sum, p) => sum + (p.quantity * p.currentPrice),
      0
    );
    return Math.round((portfolio.cash + positionsValue) * 100) / 100;
  }

  /**
   * Places a LIMIT order into the pending queue (no immediate fill unless market matches).
   */
  static placeLimitOrder(
    portfolio: Portfolio,
    order: {
      symbol: string;
      side: 'BUY' | 'SELL';
      quantity: number;
      limitPrice: number;
      stopLoss?: number;
      takeProfit?: number;
    }
  ): { updatedPortfolio: Portfolio; pendingOrder: Order } {
    const fees = this.calculateFees(order.quantity * order.limitPrice);
    const pendingOrder: Order = {
      id: 'ORD-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      symbol: order.symbol,
      side: order.side,
      type: 'LIMIT',
      quantity: order.quantity,
      limitPrice: order.limitPrice,
      stopLoss: order.stopLoss,
      takeProfit: order.takeProfit,
      status: 'PENDING',
      createdAt: Date.now(),
      fees,
    };

    return {
      pendingOrder,
      updatedPortfolio: {
        ...portfolio,
        pendingOrders: [pendingOrder, ...(portfolio.pendingOrders ?? [])],
      },
    };
  }

  /**
   * Cancels a pending LIMIT order.
   */
  static cancelPendingOrder(portfolio: Portfolio, orderId: string): Portfolio {
    return {
      ...portfolio,
      pendingOrders: (portfolio.pendingOrders ?? []).filter(o => o.id !== orderId),
    };
  }

  /**
   * Checks pending LIMIT orders against updated market prices and fills eligible ones.
   */
  static processPendingOrders(
    portfolio: Portfolio,
    quotes: Record<string, StockQuote>
  ): { updatedPortfolio: Portfolio; filledTrades: TradeHistoryItem[] } {
    const pending = portfolio.pendingOrders ?? [];
    if (pending.length === 0) return { updatedPortfolio: portfolio, filledTrades: [] };

    let nextPortfolio = portfolio;
    const remaining: Order[] = [];
    const filledTrades: TradeHistoryItem[] = [];

    for (const order of pending) {
      const quote = quotes[order.symbol];
      const limitPrice = order.limitPrice ?? 0;
      if (!quote || limitPrice <= 0) {
        remaining.push(order);
        continue;
      }

      const canFillBuy = order.side === 'BUY' && quote.currentPrice <= limitPrice;
      const canFillSell = order.side === 'SELL' && quote.currentPrice >= limitPrice;

      if (canFillBuy) {
        const check = this.validateBuy(nextPortfolio, order.symbol, order.quantity, limitPrice);
        if (check.valid) {
          const { updatedPortfolio, trade } = this.executeBuy(nextPortfolio, {
            symbol: order.symbol,
            quantity: order.quantity,
            price: limitPrice,
            orderType: 'LIMIT',
            stopLoss: order.stopLoss,
            takeProfit: order.takeProfit,
          });
          nextPortfolio = updatedPortfolio;
          filledTrades.push(trade);
        }
        // If insufficient cash at fill time, drop/reject it cleanly
      } else if (canFillSell) {
        const check = this.validateSell(nextPortfolio, order.symbol, order.quantity);
        if (check.valid) {
          const { updatedPortfolio, trade } = this.executeSell(nextPortfolio, {
            symbol: order.symbol,
            quantity: order.quantity,
            price: limitPrice,
            orderType: 'LIMIT',
          });
          nextPortfolio = updatedPortfolio;
          filledTrades.push(trade);
        }
      } else {
        remaining.push(order);
      }
    }

    return {
      updatedPortfolio: {
        ...nextPortfolio,
        pendingOrders: remaining,
      },
      filledTrades,
    };
  }
}
