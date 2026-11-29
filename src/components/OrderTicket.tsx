import React, { useState } from 'react';
import { StockQuote, OrderType, OrderSide } from '../types/market';
import { TradingEngine } from '../engine/TradingEngine';
import { ArrowUpRight, ArrowDownRight, ShieldCheck, Info } from 'lucide-react';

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
    <div className="bg-[#0f1422] border border-slate-800 rounded-lg p-4 text-xs font-sans shadow-xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-200 tracking-wide">ORDER TICKET</span>
          <span className="text-[10px] font-mono text-slate-500">REGULAR / CNC</span>
        </div>
        <div className="font-mono text-[11px] text-slate-400">
          CMP: <span className="font-bold text-slate-100">₹{stock.currentPrice.toFixed(2)}</span>
        </div>
      </div>

      {/* Side Selectors (BUY / SELL) */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setSide('BUY')}
          className={`py-2 rounded font-bold text-xs font-mono transition flex items-center justify-center gap-1.5 ${
            side === 'BUY'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <ArrowUpRight size={14} />
          <span>BUY</span>
        </button>
        <button
          type="button"
          onClick={() => setSide('SELL')}
          className={`py-2 rounded font-bold text-xs font-mono transition flex items-center justify-center gap-1.5 ${
            side === 'SELL'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <ArrowDownRight size={14} />
          <span>SELL ({holdingQuantity})</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Order Type Toggle */}
        <div className="flex items-center justify-between text-slate-400 text-xs">
          <span>Order Type</span>
          <div className="flex items-center gap-1 bg-[#090d16] p-0.5 rounded border border-slate-800">
            <button
              type="button"
              onClick={() => setOrderType('MARKET')}
              className={`px-3 py-1 rounded text-[11px] font-mono font-medium transition ${
                orderType === 'MARKET' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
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
              className={`px-3 py-1 rounded text-[11px] font-mono font-medium transition ${
                orderType === 'LIMIT' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Limit
            </button>
          </div>
        </div>

        {/* Quantity */}
        <div>
          <div className="flex justify-between text-slate-400 text-xs mb-1 font-mono">
            <span>Quantity:</span>
            <span>{side === 'BUY' ? `Max ~${Math.floor(availableCash / stock.currentPrice)}` : `Hold: ${holdingQuantity}`}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full bg-[#090d16] border border-slate-800 rounded px-3 py-2 text-slate-100 font-mono text-sm focus:outline-none focus:border-indigo-500"
            />
            {[10, 25, 50].map((qty) => (
              <button
                key={qty}
                type="button"
                onClick={() => setQuantity(qty)}
                className="px-2 py-2 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded font-mono text-[10px]"
              >
                +{qty}
              </button>
            ))}
          </div>
        </div>

        {/* Limit Price */}
        {orderType === 'LIMIT' && (
          <div>
            <div className="flex justify-between text-slate-400 text-xs mb-1 font-mono">
              <span>Price (₹):</span>
              <span className="text-slate-500">Tick: 0.05</span>
            </div>
            <input
              type="number"
              step="0.05"
              value={limitPrice}
              onChange={(e) => setLimitPrice(parseFloat(e.target.value) || stock.currentPrice)}
              className="w-full bg-[#090d16] border border-slate-800 rounded px-3 py-2 text-slate-100 font-mono text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>
        )}

        {/* Risk Bracket (Stop Loss & Take Profit) */}
        {side === 'BUY' && (
          <div className="border-t border-slate-800/80 pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={enableBracket}
                  onChange={(e) => setEnableBracket(e.target.checked)}
                  className="rounded bg-[#090d16] border-slate-800 text-indigo-600 focus:ring-0"
                />
                <span className="font-medium flex items-center gap-1">
                  <ShieldCheck size={13} className="text-emerald-400" />
                  <span>Risk Bracket (SL / TP)</span>
                </span>
              </label>
              <span className="text-[10px] text-slate-500 font-mono">Recommended</span>
            </div>

            {enableBracket && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-[10px] text-rose-400 font-mono block mb-0.5">Stop-Loss (₹)</span>
                  <input
                    type="number"
                    step="0.05"
                    value={stopLoss}
                    onChange={(e) => setStopLoss(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#090d16] border border-slate-800 rounded px-2 py-1.5 text-slate-200 font-mono text-xs focus:outline-none"
                  />
                  <span className="text-[9px] text-slate-500 font-mono">
                    -{(((stock.currentPrice - stopLoss) / stock.currentPrice) * 100).toFixed(1)}%
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-emerald-400 font-mono block mb-0.5">Take-Profit (₹)</span>
                  <input
                    type="number"
                    step="0.05"
                    value={takeProfit}
                    onChange={(e) => setTakeProfit(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#090d16] border border-slate-800 rounded px-2 py-1.5 text-slate-200 font-mono text-xs focus:outline-none"
                  />
                  <span className="text-[9px] text-slate-500 font-mono">
                    +{(((takeProfit - stock.currentPrice) / stock.currentPrice) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Breakdown Box */}
        <div className="bg-[#090d16] rounded border border-slate-800/80 p-2.5 space-y-1 font-mono text-[11px]">
          <div className="flex justify-between text-slate-400">
            <span>Value:</span>
            <span>₹{grossTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Charges (STT+Exch):</span>
            <span>₹{estimatedFees.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-200 font-bold border-t border-slate-800/80 pt-1">
            <span>{side === 'BUY' ? 'Total Cash Req:' : 'Net Proceeds:'}</span>
            <span className={side === 'BUY' ? 'text-amber-400' : 'text-emerald-400'}>
              ₹{(side === 'BUY' ? totalRequired : grossTotal - estimatedFees).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!canAfford}
          className={`w-full py-2.5 rounded font-bold font-mono text-xs tracking-wider uppercase transition disabled:opacity-40 disabled:cursor-not-allowed ${
            side === 'BUY'
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
              : 'bg-rose-600 hover:bg-rose-500 text-white shadow-sm'
          }`}
        >
          {side} {quantity} {stock.symbol} @ {orderType === 'MARKET' ? 'MKT' : `₹${execPrice}`}
        </button>
      </form>
    </div>
  );
};
