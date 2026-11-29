import React, { useState } from 'react';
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
  Clock,
  ArrowDownRight,
  ArrowUpRight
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
  const [confirmSquareOff, setConfirmSquareOff] = useState<string | null>(null);

  const stockMap = Object.fromEntries(stocks.map(s => [s.symbol, s]));

  // Always use live prices for mark-to-market
  const livePortfolio = TradingEngine.markToMarket(portfolio, stockMap);
  const equity = TradingEngine.getPortfolioEquity(livePortfolio);
  const totalReturn = equity - portfolio.startingBalance;
  const returnPercent = (totalReturn / portfolio.startingBalance) * 100;

  const closedTrades = portfolio.tradeHistory.filter(t => t.realizedPnL !== undefined);
  const winningTrades = closedTrades.filter(t => (t.realizedPnL ?? 0) > 0);
  const losingTrades = closedTrades.filter(t => (t.realizedPnL ?? 0) < 0);
  const winRate = closedTrades.length > 0 ? (winningTrades.length / closedTrades.length) * 100 : 0;

  const positionsArray = Object.values(livePortfolio.positions);
  const totalInvested = positionsArray.reduce((acc, p) => acc + (p.quantity * p.averageBuyPrice), 0);
  const liveInvestedValue = positionsArray.reduce((acc, p) => acc + (p.quantity * p.currentPrice), 0);
  const totalUnrealized = positionsArray.reduce((acc, p) => acc + p.unrealizedPnL, 0);

  const avgWin = winningTrades.length > 0
    ? winningTrades.reduce((s, t) => s + (t.realizedPnL ?? 0), 0) / winningTrades.length
    : 0;
  const avgLoss = losingTrades.length > 0
    ? Math.abs(losingTrades.reduce((s, t) => s + (t.realizedPnL ?? 0), 0) / losingTrades.length)
    : 0;
  const riskRewardRatio = avgLoss > 0 ? (avgWin / avgLoss).toFixed(2) : '—';

  const buyTrades = portfolio.tradeHistory.filter(t => t.side === 'BUY');
  const buysWithSL = buyTrades.filter(t => t.hasStopLoss).length;
  const slAdherence = buyTrades.length > 0 ? Math.round((buysWithSL / buyTrades.length) * 100) : 100;

  // Overtrading index: rapid trades within 5 mins
  const recentTen = portfolio.tradeHistory.slice(0, 10);
  let rapidPairs = 0;
  for (let i = 0; i < recentTen.length - 1; i++) {
    if ((recentTen[i].timestamp - recentTen[i + 1].timestamp) < 60000) rapidPairs++;
  }
  const overtradingLabel = rapidPairs >= 4 ? 'High Churn' : rapidPairs >= 2 ? 'Moderate' : 'Disciplined';

  const handleSquareOff = (symbol: string) => {
    const pos = livePortfolio.positions[symbol];
    const liveStock = stockMap[symbol];
    if (!pos || !liveStock || !onSquareOffPosition) return;
    onSquareOffPosition(symbol, pos.quantity, liveStock.currentPrice);
    setConfirmSquareOff(null);
  };

  return (
    <div className="space-y-6">

      {/* ── 1. Summary Metric Cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Equity */}
        <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Equity</div>
          <div className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white">
            ₹{equity.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <div className={`flex items-center gap-1 pt-0.5 text-xs font-semibold ${totalReturn >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {totalReturn >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {totalReturn >= 0 ? '+' : ''}₹{Math.abs(totalReturn).toFixed(0)} ({returnPercent.toFixed(2)}%)
          </div>
        </div>

        {/* Realized P&L */}
        <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Realized P&L</div>
          <div className={`text-2xl font-extrabold font-mono ${portfolio.realizedPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {portfolio.realizedPnL >= 0 ? '+' : ''}₹{portfolio.realizedPnL.toFixed(2)}
          </div>
          <div className="text-[11px] text-slate-500 pt-0.5 font-mono">
            Fees paid: ₹{portfolio.totalFeesPaid.toFixed(2)}
          </div>
        </div>

        {/* Unrealized P&L */}
        <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Unrealized P&L</div>
          <div className={`text-2xl font-extrabold font-mono ${totalUnrealized >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {totalUnrealized >= 0 ? '+' : ''}₹{totalUnrealized.toFixed(2)}
          </div>
          <div className="text-[11px] text-slate-500 pt-0.5">
            {positionsArray.length} open position{positionsArray.length !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Win Rate */}
        <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Win Rate</div>
          <div className="text-2xl font-extrabold font-mono text-sky-600 dark:text-sky-400">
            {winRate.toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-500 pt-0.5">
            <span className="text-emerald-600 font-semibold">{winningTrades.length}W</span>
            {' · '}
            <span className="text-rose-600 font-semibold">{losingTrades.length}L</span>
            {' · RRR '}
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">{riskRewardRatio}</span>
          </div>
        </div>
      </div>

      {/* ── 2. Open Positions ── */}
      <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
        <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
          <Activity size={16} className="text-sky-600 dark:text-sky-400" />
          Open Positions
        </h3>

        {positionsArray.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-sm space-y-2">
            <Target size={32} className="mx-auto text-slate-300 dark:text-slate-700" />
            <p>No open positions. Go to <strong>Trading Desk</strong> and place a buy order.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-400 font-semibold border-b border-slate-100 dark:border-slate-800">
                  <th className="py-2 px-3">Symbol</th>
                  <th className="py-2 px-3">Qty</th>
                  <th className="py-2 px-3">Avg Buy</th>
                  <th className="py-2 px-3">LTP</th>
                  <th className="py-2 px-3">Invested</th>
                  <th className="py-2 px-3">Mkt Value</th>
                  <th className="py-2 px-3">Stop-Loss</th>
                  <th className="py-2 px-3">Target</th>
                  <th className="py-2 px-3 text-right">Unreal. P&L</th>
                  <th className="py-2 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {positionsArray.map(pos => {
                  const liveStock = stockMap[pos.symbol];
                  const livePrice = liveStock?.currentPrice ?? pos.currentPrice;
                  const liveValue = pos.quantity * livePrice;
                  const invested = pos.quantity * pos.averageBuyPrice;
                  const livePnL = liveValue - invested;
                  const livePnLPct = ((livePrice - pos.averageBuyPrice) / pos.averageBuyPrice) * 100;
                  const isConfirming = confirmSquareOff === pos.symbol;

                  return (
                    <tr key={pos.symbol} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 font-mono">
                      <td className="py-2.5 px-3 font-extrabold font-sans text-slate-900 dark:text-slate-100">{pos.symbol}</td>
                      <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{pos.quantity}</td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">₹{pos.averageBuyPrice.toFixed(2)}</td>
                      <td className="py-2.5 px-3">
                        <span className={livePnL >= 0 ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-rose-600 dark:text-rose-400 font-semibold'}>
                          ₹{livePrice.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">₹{invested.toFixed(0)}</td>
                      <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">₹{liveValue.toFixed(0)}</td>
                      <td className="py-2.5 px-3 text-rose-500">{pos.stopLoss ? `₹${pos.stopLoss.toFixed(2)}` : '—'}</td>
                      <td className="py-2.5 px-3 text-emerald-600 dark:text-emerald-400">{pos.takeProfit ? `₹${pos.takeProfit.toFixed(2)}` : '—'}</td>
                      <td className={`py-2.5 px-3 text-right font-bold ${livePnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {livePnL >= 0 ? '+' : ''}₹{livePnL.toFixed(2)}
                        <span className="text-[10px] ml-1 opacity-75">({livePnLPct >= 0 ? '+' : ''}{livePnLPct.toFixed(2)}%)</span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {!isConfirming ? (
                          <button
                            onClick={() => setConfirmSquareOff(pos.symbol)}
                            className="px-2 py-1 rounded-lg text-[11px] font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950 border border-rose-200 dark:border-rose-900/60 transition flex items-center gap-1 ml-auto"
                          >
                            <ArrowDownRight size={11} />
                            Square Off
                          </button>
                        ) : (
                          <div className="flex items-center gap-1 justify-end">
                            <button
                              onClick={() => handleSquareOff(pos.symbol)}
                              className="px-2 py-1 rounded-lg text-[11px] font-bold bg-rose-600 text-white hover:bg-rose-700 transition"
                            >Confirm</button>
                            <button
                              onClick={() => setConfirmSquareOff(null)}
                              className="px-2 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 transition"
                            >Cancel</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── 3. Risk & Discipline Scorecard ── */}
      <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
        <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
          <ShieldCheck size={16} className="text-sky-600 dark:text-sky-400" />
          Risk & Discipline Scorecard
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Stop-Loss Adherence */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 space-y-2">
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300 text-xs">
              <span>Stop-Loss Adherence</span>
              <span className="font-mono font-bold text-sky-600 dark:text-sky-400">{slAdherence}%</span>
            </div>
            <div className="text-[10px] text-slate-500">
              {buyTrades.length > 0 ? `${buysWithSL} of ${buyTrades.length} buys protected` : 'No buy orders yet'}
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${slAdherence >= 80 ? 'bg-emerald-500' : slAdherence >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`}
                style={{ width: `${slAdherence}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed">Always attach a stop-loss to cap downside risk.</p>
          </div>

          {/* Cash Cushion */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 space-y-2">
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300 text-xs">
              <span>Cash Cushion</span>
              <span className="font-mono">₹{livePortfolio.cash.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
            </div>
            <div className="text-[10px] text-slate-500">
              {((livePortfolio.cash / equity) * 100).toFixed(1)}% of portfolio in cash
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${(livePortfolio.cash / equity) > 0.3 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                style={{ width: `${Math.min((livePortfolio.cash / equity) * 100, 100)}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed">Keep 30–40% cash to capitalize on pullbacks.</p>
          </div>

          {/* Concentration */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 space-y-2">
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300 text-xs">
              <span>Max Concentration</span>
              <span className="font-mono">
                {positionsArray.length > 0
                  ? Math.max(...positionsArray.map(p => ((p.quantity * p.currentPrice) / equity) * 100)).toFixed(1) + '%'
                  : '0%'}
              </span>
            </div>
            <div className="text-[10px] text-slate-500">Single-stock position weight</div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  positionsArray.length === 0 ? 'bg-emerald-500'
                  : Math.max(...positionsArray.map(p => ((p.quantity * p.currentPrice) / equity) * 100)) <= 20 ? 'bg-emerald-500'
                  : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(positionsArray.length > 0 ? Math.max(...positionsArray.map(p => ((p.quantity * p.currentPrice) / equity) * 100)) : 0, 100)}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed">Professional standard: &lt;20% per stock.</p>
          </div>

          {/* Overtrading Index */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 space-y-2">
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300 text-xs">
              <span>Overtrading Index</span>
              <span className={`font-mono font-bold ${
                overtradingLabel === 'Disciplined' ? 'text-emerald-600 dark:text-emerald-400'
                : overtradingLabel === 'Moderate' ? 'text-amber-600 dark:text-amber-400'
                : 'text-rose-600 dark:text-rose-400'
              }`}>{overtradingLabel}</span>
            </div>
            <div className="text-[10px] text-slate-500">{portfolio.tradeHistory.length} total orders filled</div>
            <div className="flex gap-3 pt-1">
              <div className="flex items-center gap-1 text-[11px]">
                <ArrowUpRight size={12} className="text-emerald-500" />
                <span className="text-slate-600 dark:text-slate-400">{buyTrades.length} Buys</span>
              </div>
              <div className="flex items-center gap-1 text-[11px]">
                <ArrowDownRight size={12} className="text-rose-500" />
                <span className="text-slate-600 dark:text-slate-400">{portfolio.tradeHistory.filter(t => t.side === 'SELL').length} Sells</span>
              </div>
            </div>
            <div className="text-[10px] text-slate-500">
              {buyTrades.length > 0 ? `Avg buy value: ₹${(totalInvested / buyTrades.length).toFixed(0)}` : 'Patience beats frequency'}
            </div>
          </div>
        </div>
      </div>

      {/* ── 4. Trade Audit Log ── */}
      <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
        <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
          <Clock size={16} className="text-sky-600 dark:text-sky-400" />
          Order Execution Audit Log
          <span className="ml-auto text-xs font-normal text-slate-400 font-mono">{portfolio.tradeHistory.length} records</span>
        </h3>

        {portfolio.tradeHistory.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-xs">
            Executed trades will appear here with fill price, timestamp, and simulated tax details.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="text-slate-400 font-sans font-semibold border-b border-slate-100 dark:border-slate-800">
                  <th className="py-2 px-3">Time</th>
                  <th className="py-2 px-3">Symbol</th>
                  <th className="py-2 px-3">Side</th>
                  <th className="py-2 px-3">Type</th>
                  <th className="py-2 px-3">Qty</th>
                  <th className="py-2 px-3">Fill Price</th>
                  <th className="py-2 px-3">Fees</th>
                  <th className="py-2 px-3 text-right">Realized P&L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {portfolio.tradeHistory.map(trade => (
                  <tr key={trade.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                    <td className="py-2.5 px-3 text-slate-500 text-[11px]">
                      {new Date(trade.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                    <td className="py-2.5 px-3 font-bold font-sans text-slate-900 dark:text-slate-100">{trade.symbol}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        trade.side === 'BUY'
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                          : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400'
                      }`}>
                        {trade.side}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">{trade.orderType}</td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{trade.quantity}</td>
                    <td className="py-2.5 px-3 text-slate-900 dark:text-slate-100">₹{trade.price.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-slate-500">₹{trade.fees.toFixed(2)}</td>
                    <td className={`py-2.5 px-3 text-right font-bold ${
                      trade.realizedPnL !== undefined
                        ? trade.realizedPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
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
