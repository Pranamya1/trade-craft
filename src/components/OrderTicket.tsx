import React, { useState } from 'react';
import { StockQuote, OrderType, OrderSide } from '../types/market';
import { TradingEngine } from '../engine/TradingEngine';
import { ArrowUpRight, ArrowDownRight, Shield, Zap, AlertCircle } from 'lucide-react';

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

  const execPrice = orderType === 'MARKET' ? stock.currentPrice : limitPrice;
  const grossTotal = quantity * execPrice;
  const estimatedFees = TradingEngine.calculateFees(grossTotal);
  const totalRequired = grossTotal + estimatedFees;

  const canAfford = side === 'BUY' ? availableCash >= totalRequired : holdingQuantity >= quantity;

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
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-xl text-xs space-y-4">
      {/* Side Tabs (BUY / SELL) */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-lg border border-slate-800">
        <button
          type="button"
          onClick={() => setSide('BUY')}
          className={`py-2 rounded-md font-bold transition flex items-center justify-center gap-1.5 ${
            side === 'BUY'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ArrowUpRight size={14} />
          <span>BUY</span>
        </button>
        <button
          type="button"
          onClick={() => setSide('SELL')}
          className={`py-2 rounded-md font-bold transition flex items-center justify-center gap-1.5 ${
            side === 'SELL'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ArrowDownRight size={14} />
          <span>SELL ({holdingQuantity})</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Order Type Toggle */}
        <div className="flex items-center justify-between">
          <span className="text-slate-400 font-medium">Order Type:</span>
          <div className="flex items-center gap-1 bg-slate-950 p-0.5 rounded border border-slate-800">
            <button
              type="button"
              onClick={() => setOrderType('MARKET')}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition ${
                orderType === 'MARKET' ? 'bg-indigo-600 text-white' : 'text-slate-400'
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
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition ${
                orderType === 'LIMIT' ? 'bg-indigo-600 text-white' : 'text-slate-400'
              }`}
            >
              Limit
            </button>
          </div>
        </div>

        {/* Quantity Input */}
        <div>
          <div className="flex justify-between text-slate-400 mb-1">
            <span>Quantity (Shares):</span>
            <span className="text-[11px] font-mono text-slate-500">
              {side === 'BUY' 
                ? `Max ~${Math.floor(availableCash / stock.currentPrice)}`
                : `Holding: ${holdingQuantity}`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono text-sm focus:outline-none focus:border-indigo-500"
            />
            {/* Quick Sizing Buttons */}
            <div className="flex items-center gap-1">
              {[10, 25, 50].map((qty) => (
                <button
                  key={qty}
                  type="button"
                  onClick={() => setQuantity(qty)}
                  className="px-2 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] font-mono"
                >
                  +{qty}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Limit Price Input if LIMIT selected */}
        {orderType === 'LIMIT' && (
          <div>
            <div className="flex justify-between text-slate-400 mb-1">
              <span>Limit Price (₹):</span>
              <span className="text-[11px] text-slate-500 font-mono">CMP: ₹{stock.currentPrice}</span>
            </div>
            <input
              type="number"
              step="0.05"
              value={limitPrice}
              onChange={(e) => setLimitPrice(parseFloat(e.target.value) || stock.currentPrice)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>
        )}

        {/* Stop Loss & Take Profit (Risk Bracket) for BUY */}
        {side === 'BUY' && (
          <div className="border-t border-slate-800 pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-slate-300 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableBracket}
                  onChange={(e) => setEnableBracket(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-0"
                />
                <span className="flex items-center gap-1">
                  <Shield size={12} className="text-emerald-400" />
                  <span>Risk Management Bracket</span>
                </span>
              </label>
              <span className="text-[10px] text-indigo-300">Recommended</span>
            </div>

            {enableBracket && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-[10px] text-rose-400 block mb-0.5">Stop-Loss (₹)</span>
                  <input
                    type="number"
                    step="0.05"
                    value={stopLoss}
                    onChange={(e) => setStopLoss(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-rose-500/30 rounded px-2 py-1.5 text-slate-200 font-mono text-xs focus:outline-none"
                  />
                  <span className="text-[9px] text-slate-500">
                    Risk: -{(((stock.currentPrice - stopLoss) / stock.currentPrice) * 100).toFixed(1)}%
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-emerald-400 block mb-0.5">Take-Profit (₹)</span>
                  <input
                    type="number"
                    step="0.05"
                    value={takeProfit}
                    onChange={(e) => setTakeProfit(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-emerald-500/30 rounded px-2 py-1.5 text-slate-200 font-mono text-xs focus:outline-none"
                  />
                  <span className="text-[9px] text-slate-500">
                    Reward: +{(((takeProfit - stock.currentPrice) / stock.currentPrice) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Cost & Fee Summary */}
        <div className="bg-slate-950/70 rounded-lg p-2.5 border border-slate-800 space-y-1 font-mono text-[11px]">
          <div className="flex justify-between text-slate-400">
            <span>Gross Order Value:</span>
            <span>₹{grossTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Simulated STT & Charges:</span>
            <span>₹{estimatedFees.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-200 font-bold border-t border-slate-800/80 pt-1">
            <span>{side === 'BUY' ? 'Total Required Cash:' : 'Net Receivable:'}</span>
            <span className={side === 'BUY' ? 'text-amber-400' : 'text-emerald-400'}>
              ₹{(side === 'BUY' ? totalRequired : grossTotal - estimatedFees).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {/* Validation Warning */}
        {!canAfford && (
          <div className="flex items-center gap-1.5 text-rose-400 text-[11px] bg-rose-950/30 border border-rose-500/30 p-2 rounded-lg">
            <AlertCircle size={14} className="flex-shrink-0" />
            <span>
              {side === 'BUY' 
                ? 'Insufficient virtual cash to place this order.' 
                : 'Insufficient shares to execute sell order.'}
            </span>
          </div>
        )}

        {/* Submit Execution Button */}
        <button
          type="submit"
          disabled={!canAfford}
          className={`w-full py-2.5 rounded-lg font-bold text-xs tracking-wider uppercase transition shadow-md disabled:opacity-40 disabled:cursor-not-allowed ${
            side === 'BUY'
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950'
              : 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-950'
          }`}
        >
          {side} {quantity} {stock.symbol} @ {orderType === 'MARKET' ? 'Market' : `₹${execPrice}`}
        </button>
      </form>
    </div>
  );
};
