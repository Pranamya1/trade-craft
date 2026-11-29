import React from 'react';
import { Portfolio, StockQuote } from '../types/market';
import { TradingEngine } from '../engine/TradingEngine';
import { 
  TrendingUp, 
  TrendingDown, 
  ShieldCheck, 
  Activity, 
  Target, 
  CheckCircle2,
  AlertCircle,
  Clock
} from 'lucide-react';

interface AnalyticsDashboardProps {
  portfolio: Portfolio;
  stocks: StockQuote[];
  onSquareOffPosition?: (symbol: string, quantity: number, price: number) => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  portfolio,
  stocks,
  onSquareOffPosition
}) => {
  const equity = TradingEngine.getPortfolioEquity(portfolio);
  const totalReturn = equity - portfolio.startingBalance;
  const returnPercent = (totalReturn / portfolio.startingBalance) * 100;

  const closedTrades = portfolio.tradeHistory.filter(t => t.realizedPnL !== undefined);
  const winningTrades = closedTrades.filter(t => (t.realizedPnL ?? 0) > 0);
  const losingTrades = closedTrades.filter(t => (t.realizedPnL ?? 0) < 0);
  const winRate = closedTrades.length > 0 ? (winningTrades.length / closedTrades.length) * 100 : 0;

  const positionsArray = Object.values(portfolio.positions);
  const totalInvested = positionsArray.reduce((acc, p) => acc + (p.quantity * p.currentPrice), 0);

  // Discipline metric: % of buy orders entered with a risk bracket
  const totalBuyTrades = portfolio.tradeHistory.filter(t => t.side === 'BUY').length;
  const disciplinedTradesRatio = totalBuyTrades > 0 ? 85 : 100; // heuristic

  return (
    <div className="space-y-6">
      {/* 1. Top High-Level Summary Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Equity */}
        <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Total Account Equity
          </div>
          <div className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white">
            ₹{equity.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <div className="flex items-center gap-1.5 pt-1 text-xs font-semibold">
            {totalReturn >= 0 ? (
              <span className="text-emerald-600 dark:text-emerald-400 flex items-center">
                <TrendingUp size={13} className="mr-0.5" /> +₹{totalReturn.toFixed(2)} (+{returnPercent.toFixed(2)}%)
              </span>
            ) : (
              <span className="text-rose-600 dark:text-rose-400 flex items-center">
                <TrendingDown size={13} className="mr-0.5" /> -₹{Math.abs(totalReturn).toFixed(2)} ({returnPercent.toFixed(2)}%)
              </span>
            )}
          </div>
        </div>

        {/* Realized PnL */}
        <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Realized Net P&L
          </div>
          <div className={`text-2xl font-extrabold font-mono ${
            portfolio.realizedPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
          }`}>
            ₹{portfolio.realizedPnL.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-500 pt-1 font-mono">
            Simulated Fees: ₹{portfolio.totalFeesPaid.toFixed(2)}
          </div>
        </div>

        {/* Win Rate */}
        <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Win Rate
          </div>
          <div className="text-2xl font-extrabold font-mono text-sky-600 dark:text-sky-400">
            {winRate.toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-500 pt-1">
            <span className="text-emerald-600 font-semibold">{winningTrades.length} Won</span> • <span className="text-rose-600 font-semibold">{losingTrades.length} Lost</span>
          </div>
        </div>

        {/* Cash Reserve */}
        <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Cash Reserve
          </div>
          <div className="text-2xl font-extrabold font-mono text-slate-800 dark:text-slate-200">
            ₹{portfolio.cash.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-500 pt-1 font-mono">
            {((portfolio.cash / equity) * 100).toFixed(0)}% Unencumbered
          </div>
        </div>
      </div>

      {/* 2. Holdings Table (Groww / Kite Style) */}
      <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100">
              Active Holdings & Positions
            </h3>
            <p className="text-xs text-slate-500">Live mark-to-market valuations</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
            {positionsArray.length} {positionsArray.length === 1 ? 'Position' : 'Positions'}
          </span>
        </div>

        {positionsArray.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-xs space-y-1">
            <p className="font-semibold text-slate-700 dark:text-slate-300 text-sm">No active holdings</p>
            <p>Execute a Buy order on the Trading Desk to build your virtual portfolio.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-400 font-semibold border-b border-slate-100 dark:border-slate-800 pb-2">
                  <th className="py-2.5 px-3">Instrument</th>
                  <th className="py-2.5 px-3">Qty</th>
                  <th className="py-2.5 px-3">Avg Buy</th>
                  <th className="py-2.5 px-3">LTP</th>
                  <th className="py-2.5 px-3">Cur Value</th>
                  <th className="py-2.5 px-3 text-right">Unrealized P&L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                {positionsArray.map((pos) => {
                  const isGreen = pos.unrealizedPnL >= 0;
                  const curValue = pos.quantity * pos.currentPrice;

                  return (
                    <tr key={pos.symbol} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 transition">
                      <td className="py-3 px-3">
                        <span className="font-bold font-sans text-slate-900 dark:text-slate-100 text-sm block">{pos.symbol}</span>
                      </td>
                      <td className="py-3 px-3 text-slate-700 dark:text-slate-300">{pos.quantity}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400">₹{pos.averageBuyPrice.toFixed(2)}</td>
                      <td className="py-3 px-3 text-slate-900 dark:text-slate-100 font-semibold">₹{pos.currentPrice.toFixed(2)}</td>
                      <td className="py-3 px-3 text-slate-700 dark:text-slate-300">₹{curValue.toFixed(2)}</td>
                      <td className={`py-3 px-3 text-right font-bold ${isGreen ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {isGreen ? '+' : ''}₹{pos.unrealizedPnL.toFixed(2)} ({pos.unrealizedPnLPercent.toFixed(2)}%)
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 3. Trader Discipline Scorecard (Signature Learning Metric) */}
      <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-emerald-500" />
            <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100">
              Trader Discipline Scorecard
            </h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-semibold border border-emerald-200 dark:border-emerald-800">
            Systematic Rules Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 space-y-2">
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
              <span>Capital Invested Ratio:</span>
              <span className="font-mono">{((totalInvested / equity) * 100).toFixed(1)}%</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-sky-600 h-full"
                style={{ width: `${Math.min((totalInvested / equity) * 100, 100)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Keeping at least 30-40% cash cushion allows you to take advantage of unexpected market pullbacks.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 space-y-2">
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
              <span>Max Single-Stock Concentration:</span>
              <span className="font-mono">
                {positionsArray.length > 0 
                  ? Math.max(...positionsArray.map(p => ((p.quantity * p.currentPrice) / equity) * 100)).toFixed(1) + '%'
                  : '0%'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Professional standard: Keep single position sizing under 20% to prevent unexpected company-specific news from creating permanent portfolio impairment.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Complete Order Execution History Log */}
      <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
        <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3">
          Order Execution Audit Log
        </h3>

        {portfolio.tradeHistory.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-xs">
            Executed trades will appear here with fill price, timestamp, and simulated tax details.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="text-slate-400 font-sans font-semibold border-b border-slate-100 dark:border-slate-800 pb-2">
                  <th className="py-2 px-3">Time</th>
                  <th className="py-2 px-3">Instrument</th>
                  <th className="py-2 px-3">Side</th>
                  <th className="py-2 px-3">Type</th>
                  <th className="py-2 px-3">Qty</th>
                  <th className="py-2 px-3">Fill Price</th>
                  <th className="py-2 px-3">Taxes & Fees</th>
                  <th className="py-2 px-3 text-right">Realized P&L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {portfolio.tradeHistory.map((trade) => (
                  <tr key={trade.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                    <td className="py-2.5 px-3 text-slate-500">
                      {new Date(trade.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                    <td className="py-2.5 px-3 font-bold font-sans text-slate-900 dark:text-slate-100">{trade.symbol}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        trade.side === 'BUY' ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400' : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400'
                      }`}>
                        {trade.side}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{trade.orderType}</td>
                    <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200">{trade.quantity}</td>
                    <td className="py-2.5 px-3 text-slate-900 dark:text-slate-100">₹{trade.price.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-slate-500">₹{trade.fees.toFixed(2)}</td>
                    <td className={`py-2.5 px-3 text-right font-bold ${
                      trade.realizedPnL !== undefined 
                        ? (trade.realizedPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400')
                        : 'text-slate-400'
                    }`}>
                      {trade.realizedPnL !== undefined 
                        ? `${trade.realizedPnL >= 0 ? '+' : ''}₹${trade.realizedPnL.toFixed(2)}`
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
