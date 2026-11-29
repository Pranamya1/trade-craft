import React, { useState } from 'react';
import { StockQuote, OrderType, OrderSide } from '../types/market';
import { TradingEngine } from '../engine/TradingEngine';
import { ArrowUpRight, ArrowDownRight, ShieldCheck } from 'lucide-react';
import { InfoTooltip } from './InfoTooltip';

interface OrderTicketProps {
  stock: StockQuote;
  availableCash: number;
  holdingQuantity: number;
  onExecuteOrder: (order: {
    symbol: string;
    side: OrderSide;
    type: OrderType;
    quantity: number;
    price: number;
    stopLoss?: number;
    takeProfit?: number;
  }) => void;
}

export const OrderTicket: React.FC<OrderTicketProps> = ({
  stock,
  availableCash,
  holdingQuantity,
  onExecuteOrder,
}) => {
  const [side, setSide] = useState<OrderSide>('BUY');
  const [orderType, setOrderType] = useState<OrderType>('MARKET');
  const [quantity, setQuantity] = useState<number>(10);
  const [limitPrice, setLimitPrice] = useState<number>(stock.currentPrice);
  const [stopLoss, setStopLoss] = useState<number>(Math.round(stock.currentPrice * 0.95 * 10) / 10);
  const [takeProfit, setTakeProfit] = useState<number>(Math.round(stock.currentPrice * 1.10 * 10) / 10);
  const [enableBracket, setEnableBracket] = useState<boolean>(true);
  // Reset prices only when switching stocks (not on every price tick)
  React.useEffect(() => {
    setLimitPrice(Math.round(stock.currentPrice * 100) / 100);
    setStopLoss(Math.round(stock.currentPrice * 0.95 * 100) / 100);
    setTakeProfit(Math.round(stock.currentPrice * 1.10 * 100) / 100);
  }, [stock.symbol]);

  const execPrice = orderType === 'MARKET' ? stock.currentPrice : limitPrice;
  const grossTotal = quantity * execPrice;
  const estimatedFees = TradingEngine.calculateFees(grossTotal);
  const totalRequired = grossTotal + estimatedFees;

  const canAfford = side === 'BUY' ? availableCash >= totalRequired : holdingQuantity >= quantity;
  const maxBuyQty = Math.max(0, Math.floor((availableCash - 20) / (execPrice * 1.001)));

  // Risk-to-Reward Ratio calculation
  const riskPerShare = Math.max(0.01, execPrice - stopLoss);
  const rewardPerShare = Math.max(0, takeProfit - execPrice);
  const rrrValue = riskPerShare > 0 ? rewardPerShare / riskPerShare : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAfford || quantity <= 0) return;

    onExecuteOrder({
      symbol: stock.symbol,
      side,
      type: orderType,
      quantity,
      price: execPrice,
      stopLoss: (side === 'BUY' && enableBracket) ? stopLoss : undefined,
      takeProfit: (side === 'BUY' && enableBracket) ? takeProfit : undefined,
    });
  };

  return (
    <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 text-xs font-sans shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3">
        <div>
          <span className="font-extrabold text-sm text-slate-900 dark:text-slate-100 tracking-tight">Order Ticket</span>
          <div className="text-[11px] text-slate-500 font-mono">
            NSE EQ • CNC
            <InfoTooltip text="Cash and Carry (CNC): You buy shares with full cash and can hold them across days without leverage." />
          </div>
        </div>
        <div className="text-right font-mono">
          <span className="text-[10px] text-slate-400 block">
            LTP
            <InfoTooltip text="Last Traded Price: The most recent price at which a buyer and seller agreed." />
          </span>
          <span className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">₹{stock.currentPrice.toFixed(2)}</span>
        </div>
      </div>

      {/* Side Selectors (BUY / SELL) - Groww Style */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl">
        <button
          type="button"
          onClick={() => setSide('BUY')}
          className={`py-2 rounded-lg font-bold text-xs transition flex items-center justify-center gap-1.5 ${
            side === 'BUY'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <ArrowUpRight size={14} />
          <span>BUY</span>
        </button>
        <button
          type="button"
          onClick={() => setSide('SELL')}
          className={`py-2 rounded-lg font-bold text-xs transition flex items-center justify-center gap-1.5 ${
            side === 'SELL'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <ArrowDownRight size={14} />
          <span>SELL ({holdingQuantity})</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Order Type Toggle */}
        <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 text-xs">
          <span className="font-semibold">Order Type:</span>
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setOrderType('MARKET')}
              className={`px-3 py-1 rounded-md text-[11px] font-semibold transition ${
                orderType === 'MARKET' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'
              }`}
            >
              Market
            </button>
            <button
              type="button"
              onClick={() => {
                setOrderType('LIMIT');
                setLimitPrice(stock.currentPrice);
              }}
              className={`px-3 py-1 rounded-md text-[11px] font-semibold transition ${
                orderType === 'LIMIT' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'
              }`}
            >
              Limit
            </button>
          </div>
        </div>

        {/* Quantity */}
        <div>
          <div className="flex justify-between text-slate-600 dark:text-slate-400 text-xs mb-1 font-mono">
            <span className="font-sans font-semibold">Quantity:</span>
            <span>{side === 'BUY' ? `Max ~${Math.floor(availableCash / stock.currentPrice)} sh` : `Holding: ${holdingQuantity} sh`}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono text-sm focus:outline-none focus:border-sky-500"
            />
            {[10, 25, 50].map((qty) => (
              <button
                key={qty}
                type="button"
                onClick={() => setQuantity(q => q + qty)}
                className="px-2 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-mono text-[11px] font-semibold transition"
              >
                +{qty}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setQuantity(side === 'BUY' ? Math.max(1, maxBuyQty) : Math.max(1, holdingQuantity))}
              className="px-2 py-2 bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-300 rounded-xl font-mono text-[11px] font-bold transition"
            >
              Max
            </button>
          </div>
        </div>

        {/* Limit Price */}
        {orderType === 'LIMIT' && (
          <div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400 text-xs mb-1 font-mono">
              <span className="font-sans font-semibold">Limit Price (₹):</span>
              <span className="text-slate-400">Tick: 0.05</span>
            </div>
            <input
              type="number"
              step="0.05"
              value={limitPrice}
              onChange={(e) => setLimitPrice(parseFloat(e.target.value) || stock.currentPrice)}
              className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono text-sm focus:outline-none focus:border-sky-500"
            />
          </div>
        )}

        {/* Risk Bracket (Stop Loss & Take Profit) */}
        {side === 'BUY' && (
          <div className="border-t border-slate-100 dark:border-slate-800/80 pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={enableBracket}
                  onChange={(e) => setEnableBracket(e.target.checked)}
                  className="rounded bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-sky-600 focus:ring-0"
                />
                <span className="font-semibold flex items-center gap-1">
                  <ShieldCheck size={14} className="text-emerald-500" />
                  <span>Risk Bracket (SL / Target)</span>
                </span>
              </label>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                rrrValue >= 2
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                  : rrrValue >= 1
                  ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-900'
                  : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
              }`}>
                1 : {rrrValue.toFixed(1)} RRR
              </span>
            </div>

            {enableBracket && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-[10px] text-rose-500 font-semibold block mb-0.5">Stop-Loss (₹)</span>
                  <input
                    type="number"
                    step="0.05"
                    value={stopLoss}
                    onChange={(e) => setStopLoss(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 dark:bg-slate-900/60 border border-rose-200 dark:border-rose-900/60 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-white font-mono text-xs focus:outline-none"
                  />
                  <span className="text-[10px] text-slate-400 font-mono">
                    -{(((stock.currentPrice - stopLoss) / stock.currentPrice) * 100).toFixed(1)}% Risk
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block mb-0.5">Take-Profit (₹)</span>
                  <input
                    type="number"
                    step="0.05"
                    value={takeProfit}
                    onChange={(e) => setTakeProfit(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 dark:bg-slate-900/60 border border-emerald-200 dark:border-emerald-900/60 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-white font-mono text-xs focus:outline-none"
                  />
                  <span className="text-[10px] text-slate-400 font-mono">
                    +{(((takeProfit - stock.currentPrice) / stock.currentPrice) * 100).toFixed(1)}% Target
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Breakdown Box */}
        <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-3 space-y-1 font-mono text-[11px] border border-slate-200/60 dark:border-slate-800">
          <div className="flex justify-between text-slate-500">
            <span>Order Value:</span>
            <span>₹{grossTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>
              Simulated STT & Fees:
              <InfoTooltip text="Securities Transaction Tax (0.025%) + brokerage/exchange fees (0.05%), min ₹15 per order." />
            </span>
            <span>₹{estimatedFees.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-900 dark:text-slate-100 font-bold border-t border-slate-200 dark:border-slate-800 pt-1">
            <span>{side === 'BUY' ? 'Total Cash Required:' : 'Net Proceeds:'}</span>
            <span className={side === 'BUY' ? 'text-sky-600 dark:text-sky-400' : 'text-emerald-600 dark:text-emerald-400'}>
              ₹{(side === 'BUY' ? totalRequired : grossTotal - estimatedFees).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex justify-between text-slate-400 text-[10px] pt-0.5">
            <span>Available Cash:</span>
            <span>₹{availableCash.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
          </div>
        </div>

        {/* Primary Submit CTA */}
        <button
          type="submit"
          disabled={!canAfford}
          className={`w-full py-3 rounded-xl font-bold text-xs tracking-wide uppercase transition shadow-sm disabled:opacity-40 disabled:cursor-not-allowed ${
            side === 'BUY'
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
              : 'bg-rose-600 hover:bg-rose-700 text-white'
          }`}
        >
          {side} {quantity} {stock.symbol} @ {orderType === 'MARKET' ? 'Market' : `₹${execPrice}`}
        </button>
      </form>
    </div>
  );
};
