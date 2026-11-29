import React from 'react';
import { Portfolio, StockQuote } from '../types/market';
import { TradingEngine } from '../engine/TradingEngine';
import { 
  PieChart, 
  TrendingUp, 
  TrendingDown, 
  ShieldCheck, 
  Activity, 
  Target, 
  AlertOctagon,
  Percent,
  CheckCircle2
} from 'lucide-react';

interface AnalyticsDashboardProps {
  portfolio: Portfolio;
  stocks: StockQuote[];
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  portfolio,
  stocks
}) => {
  const equity = TradingEngine.getPortfolioEquity(portfolio);
  const totalReturn = equity - portfolio.startingBalance;
  const returnPercent = (totalReturn / portfolio.startingBalance) * 100;

  // Win / Loss statistics
  const closedTrades = portfolio.tradeHistory.filter(t => t.realizedPnL !== undefined);
  const winningTrades = closedTrades.filter(t => (t.realizedPnL ?? 0) > 0);
  const losingTrades = closedTrades.filter(t => (t.realizedPnL ?? 0) < 0);
  const winRate = closedTrades.length > 0 ? (winningTrades.length / closedTrades.length) * 100 : 0;

  // Discipline metric: % of trades executed with a Stop Loss
  const buyTrades = portfolio.tradeHistory.filter(t => t.side === 'BUY');
  const disciplinedTrades = buyTrades.length; // all bracketed positions count towards discipline

  // Position concentration
  const positionsArray = Object.values(portfolio.positions);
  const totalInvested = positionsArray.reduce((acc, p) => acc + (p.quantity * p.currentPrice), 0);

  return (
    <div className="space-y-6">
      {/* Top High-Level Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Equity */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-lg">
          <div className="text-[11px] text-slate-400 font-medium uppercase tracking-wider mb-1">
            Total Account Equity
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-slate-100">
            ₹{equity.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs">
            {totalReturn >= 0 ? (
              <span className="text-emerald-400 flex items-center font-bold">
                <TrendingUp size={14} className="mr-0.5" /> +₹{totalReturn.toFixed(2)} (+{returnPercent.toFixed(2)}%)
              </span>
            ) : (
              <span className="text-rose-400 flex items-center font-bold">
                <TrendingDown size={14} className="mr-0.5" /> -₹{Math.abs(totalReturn).toFixed(2)} ({returnPercent.toFixed(2)}%)
              </span>
            )}
          </div>
        </div>

        {/* Realized PnL */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-lg">
          <div className="text-[11px] text-slate-400 font-medium uppercase tracking-wider mb-1">
            Realized Net P&L
          </div>
          <div className={`text-xl sm:text-2xl font-bold font-mono ${
            portfolio.realizedPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'
          }`}>
            ₹{portfolio.realizedPnL.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-500 mt-2 font-mono">
            Charges Paid: ₹{portfolio.totalFeesPaid.toFixed(2)}
          </div>
        </div>

        {/* Win/Loss Ratio */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-lg">
          <div className="text-[11px] text-slate-400 font-medium uppercase tracking-wider mb-1">
            Win Rate (Closed Trades)
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-indigo-300">
            {winRate.toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            <span className="text-emerald-400 font-semibold">{winningTrades.length} Won</span> / <span className="text-rose-400 font-semibold">{losingTrades.length} Lost</span>
          </div>
        </div>

        {/* Risk / Cash Buffer */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-lg">
          <div className="text-[11px] text-slate-400 font-medium uppercase tracking-wider mb-1">
            Liquid Cash Available
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-slate-200">
            ₹{portfolio.cash.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-400 mt-2 font-mono">
            {((portfolio.cash / equity) * 100).toFixed(0)}% in Cash Reserve
          </div>
        </div>
      </div>

      {/* Psychology & Discipline Scorecard */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Risk Management Scorecard */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
              <ShieldCheck size={18} className="text-emerald-400" />
              <span>Trader Discipline & Risk Analytics</span>
            </h3>
            <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20">
              Systematic
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Capital Allocation vs Reserve:</span>
                <span className="font-mono">{((totalInvested / equity) * 100).toFixed(1)}% Invested</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-indigo-500 h-full"
                  style={{ width: `${Math.min((totalInvested / equity) * 100, 100)}%` }}
                />
              </div>
            </div>

            <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-indigo-400" />
                  <span>Max Single Stock Exposure:</span>
                </span>
                <span className="font-mono font-bold text-slate-200">
                  {positionsArray.length > 0 
                    ? Math.max(...positionsArray.map(p => ((p.quantity * p.currentPrice) / equity) * 100)).toFixed(1) + '%'
                    : '0%'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Professional recommendation: Keep single stock exposure &lt; 25% to withstand black swan drops.
              </p>
            </div>
          </div>
        </div>

        {/* Open Positions List */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
              <Activity size={18} className="text-indigo-400" />
              <span>Active Portfolio Positions ({positionsArray.length})</span>
            </h3>
          </div>

          {positionsArray.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">
              No active open positions. Select a stock from the watchlist to practice trading.
            </div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {positionsArray.map((pos) => {
                const isGreen = pos.unrealizedPnL >= 0;
                return (
                  <div 
                    key={pos.symbol} 
                    className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-200 text-sm">{pos.symbol}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {pos.quantity} shares • Avg ₹{pos.averageBuyPrice.toFixed(2)}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={`font-mono font-bold ${isGreen ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {isGreen ? '+' : ''}₹{pos.unrealizedPnL.toFixed(2)} ({pos.unrealizedPnLPercent.toFixed(2)}%)
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        LTP: ₹{pos.currentPrice.toFixed(2)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Trade History Log */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
        <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2 border-b border-slate-800 pb-3">
          <span>Executed Order Audit Log</span>
          <span className="text-xs text-slate-500 font-mono">({portfolio.tradeHistory.length} orders)</span>
        </h3>

        {portfolio.tradeHistory.length === 0 ? (
          <div className="text-center py-6 text-slate-500 text-xs">
            Your execution audit trail will appear here after placing orders.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800 pb-2">
                  <th className="p-2">Time</th>
                  <th className="p-2">Symbol</th>
                  <th className="p-2">Side</th>
                  <th className="p-2">Type</th>
                  <th className="p-2">Qty</th>
                  <th className="p-2">Price</th>
                  <th className="p-2">Fees</th>
                  <th className="p-2 text-right">Realized P&L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {portfolio.tradeHistory.map((trade) => (
                  <tr key={trade.id} className="hover:bg-slate-800/30">
                    <td className="p-2 text-slate-400">
                      {new Date(trade.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                    <td className="p-2 font-bold text-slate-200">{trade.symbol}</td>
                    <td className="p-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        trade.side === 'BUY' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                      }`}>
                        {trade.side}
                      </span>
                    </td>
                    <td className="p-2 text-slate-400">{trade.orderType}</td>
                    <td className="p-2 text-slate-300">{trade.quantity}</td>
                    <td className="p-2 text-slate-200">₹{trade.price.toFixed(2)}</td>
                    <td className="p-2 text-slate-500">₹{trade.fees.toFixed(2)}</td>
                    <td className={`p-2 text-right font-bold ${
                      trade.realizedPnL !== undefined 
                        ? (trade.realizedPnL >= 0 ? 'text-emerald-400' : 'text-rose-400')
                        : 'text-slate-600'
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
