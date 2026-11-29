import React, { useState, useRef, useEffect } from 'react';
import { Candle, StockQuote } from '../types/market';
import { 
  TrendingUp, 
  TrendingDown, 
  Maximize2, 
  Eye, 
  BarChart2, 
  Compass, 
  Layers 
} from 'lucide-react';

interface CandlestickChartProps {
  stock: StockQuote;
  entryPrice?: number;
  stopLoss?: number;
  takeProfit?: number;
  onSelectCandle?: (candle: Candle) => void;
  height?: number;
}

export const CandlestickChart: React.FC<CandlestickChartProps> = ({
  stock,
  entryPrice,
  stopLoss,
  takeProfit,
  onSelectCandle,
  height = 360,
}) => {
  const candles = stock.candles;
  const [hoveredCandle, setHoveredCandle] = useState<Candle | null>(null);
  const [showVolume, setShowVolume] = useState<boolean>(true);
  const [showSMA, setShowSMA] = useState<boolean>(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>(650);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setWidth(containerRef.current.clientWidth);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!candles || candles.length === 0) {
    return <div className="h-64 flex items-center justify-center text-slate-500">No chart data available</div>;
  }

  // Calculate Price Range
  const prices = candles.flatMap(c => [c.high, c.low]);
  if (entryPrice) prices.push(entryPrice);
  if (stopLoss) prices.push(stopLoss);
  if (takeProfit) prices.push(takeProfit);

  const minPrice = Math.min(...prices) * 0.995;
  const maxPrice = Math.max(...prices) * 1.005;
  const priceRange = maxPrice - minPrice || 1;

  // Calculate Volumes
  const maxVolume = Math.max(...candles.map(c => c.volume)) || 1;

  // Simple Moving Average (20 period)
  const smaPeriod = 20;
  const smaPoints: { x: number; y: number }[] = [];

  const chartPadding = { top: 25, bottom: showVolume ? 75 : 35, left: 10, right: 65 };
  const chartWidth = Math.max(width - chartPadding.left - chartPadding.right, 200);
  const chartHeight = height - chartPadding.top - chartPadding.bottom;

  const candleSpacing = chartWidth / candles.length;
  const candleBarWidth = Math.max(candleSpacing * 0.7, 3);

  const getY = (val: number) => {
    return chartPadding.top + chartHeight - ((val - minPrice) / priceRange) * chartHeight;
  };

  // Compute SMA points
  for (let i = 0; i < candles.length; i++) {
    if (i >= smaPeriod - 1) {
      const slice = candles.slice(i - smaPeriod + 1, i + 1);
      const avg = slice.reduce((acc, c) => acc + c.close, 0) / smaPeriod;
      const x = chartPadding.left + i * candleSpacing + candleSpacing / 2;
      const y = getY(avg);
      smaPoints.push({ x, y });
    }
  }

  const smaPath = smaPoints.length > 1
    ? `M ${smaPoints.map(p => `${p.x},${p.y}`).join(' L ')}`
    : '';

  const activeCandle = hoveredCandle || candles[candles.length - 1];

  return (
    <div ref={containerRef} className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-xl backdrop-blur relative select-none">
      {/* Header Info Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-100 text-base">{stock.symbol}</span>
            <span className="text-slate-400 hidden sm:inline">{stock.name}</span>
          </div>
          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-800 text-slate-300">
            {stock.sector}
          </span>
        </div>

        {/* OHLC and active price details */}
        {activeCandle && (
          <div className="flex items-center gap-3 sm:gap-4 font-mono text-[11px]">
            <div><span className="text-slate-500">O:</span> <span className="text-slate-200">₹{activeCandle.open.toFixed(2)}</span></div>
            <div><span className="text-slate-500">H:</span> <span className="text-emerald-400">₹{activeCandle.high.toFixed(2)}</span></div>
            <div><span className="text-slate-500">L:</span> <span className="text-rose-400">₹{activeCandle.low.toFixed(2)}</span></div>
            <div><span className="text-slate-500">C:</span> <span className={activeCandle.close >= activeCandle.open ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>₹{activeCandle.close.toFixed(2)}</span></div>
            <div className="hidden md:block"><span className="text-slate-500">Vol:</span> <span className="text-indigo-300">{(activeCandle.volume / 1000).toFixed(0)}k</span></div>
          </div>
        )}

        {/* Chart toggle tools */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowSMA(!showSMA)}
            className={`px-2 py-1 rounded text-[10px] font-medium transition ${
              showSMA ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'bg-slate-800 text-slate-400'
            }`}
            title="Toggle 20-Period Moving Average"
          >
            SMA(20)
          </button>
          <button
            onClick={() => setShowVolume(!showVolume)}
            className={`px-2 py-1 rounded text-[10px] font-medium transition ${
              showVolume ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40' : 'bg-slate-800 text-slate-400'
            }`}
            title="Toggle Volume Bars"
          >
            VOL
          </button>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative mt-2">
        <svg 
          width={width} 
          height={height}
          className="overflow-visible"
          onMouseLeave={() => setHoveredCandle(null)}
        >
          {/* Horizontal Grid lines & Price Labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
            const p = minPrice + (priceRange * (1 - pct));
            const y = chartPadding.top + (chartHeight * pct);
            return (
              <g key={idx}>
                <line
                  x1={chartPadding.left}
                  y1={y}
                  x2={width - chartPadding.right}
                  y2={y}
                  stroke="#1e293b"
                  strokeDasharray="4 4"
                />
                <text
                  x={width - chartPadding.right + 8}
                  y={y + 3}
                  fill="#64748b"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  ₹{p.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Volume bars at bottom if enabled */}
          {showVolume && candles.map((candle, idx) => {
            const x = chartPadding.left + idx * candleSpacing + (candleSpacing - candleBarWidth) / 2;
            const volHeight = (candle.volume / maxVolume) * 45;
            const y = height - 20 - volHeight;
            const isGreen = candle.close >= candle.open;

            return (
              <rect
                key={'vol-' + idx}
                x={x}
                y={y}
                width={candleBarWidth}
                height={volHeight}
                fill={isGreen ? 'rgba(16, 185, 129, 0.25)' : 'rgba(244, 63, 94, 0.25)'}
              />
            );
          })}

          {/* 20 SMA Line */}
          {showSMA && smaPath && (
            <path
              d={smaPath}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="drop-shadow"
            />
          )}

          {/* Entry Price Overlay Line */}
          {entryPrice && (
            <g>
              <line
                x1={chartPadding.left}
                y1={getY(entryPrice)}
                x2={width - chartPadding.right}
                y2={getY(entryPrice)}
                stroke="#38bdf8"
                strokeWidth="1.5"
                strokeDasharray="5 3"
              />
              <rect
                x={width - chartPadding.right + 2}
                y={getY(entryPrice) - 8}
                width="60"
                height="16"
                fill="#0284c7"
                rx="3"
              />
              <text
                x={width - chartPadding.right + 6}
                y={getY(entryPrice) + 4}
                fill="#ffffff"
                fontSize="9"
                fontWeight="bold"
                fontFamily="monospace"
              >
                ENTRY ₹{entryPrice.toFixed(0)}
              </text>
            </g>
          )}

          {/* Stop-Loss Overlay Line */}
          {stopLoss && (
            <g>
              <line
                x1={chartPadding.left}
                y1={getY(stopLoss)}
                x2={width - chartPadding.right}
                y2={getY(stopLoss)}
                stroke="#f43f5e"
                strokeWidth="1.5"
                strokeDasharray="4 2"
              />
              <rect
                x={width - chartPadding.right + 2}
                y={getY(stopLoss) - 8}
                width="56"
                height="16"
                fill="#e11d48"
                rx="3"
              />
              <text
                x={width - chartPadding.right + 6}
                y={getY(stopLoss) + 4}
                fill="#ffffff"
                fontSize="9"
                fontWeight="bold"
                fontFamily="monospace"
              >
                SL ₹{stopLoss.toFixed(0)}
              </text>
            </g>
          )}

          {/* Take-Profit Overlay Line */}
          {takeProfit && (
            <g>
              <line
                x1={chartPadding.left}
                y1={getY(takeProfit)}
                x2={width - chartPadding.right}
                y2={getY(takeProfit)}
                stroke="#10b981"
                strokeWidth="1.5"
                strokeDasharray="4 2"
              />
              <rect
                x={width - chartPadding.right + 2}
                y={getY(takeProfit) - 8}
                width="56"
                height="16"
                fill="#059669"
                rx="3"
              />
              <text
                x={width - chartPadding.right + 6}
                y={getY(takeProfit) + 4}
                fill="#ffffff"
                fontSize="9"
                fontWeight="bold"
                fontFamily="monospace"
              >
                TP ₹{takeProfit.toFixed(0)}
              </text>
            </g>
          )}

          {/* Candlesticks Rendering */}
          {candles.map((candle, idx) => {
            const x = chartPadding.left + idx * candleSpacing + (candleSpacing - candleBarWidth) / 2;
            const centerX = chartPadding.left + idx * candleSpacing + candleSpacing / 2;
            const isBull = candle.close >= candle.open;
            const topBody = Math.min(getY(candle.open), getY(candle.close));
            const bodyHeight = Math.max(Math.abs(getY(candle.close) - getY(candle.open)), 2);

            const highY = getY(candle.high);
            const lowY = getY(candle.low);
            const color = isBull ? '#10b981' : '#f43f5e';

            const isHovered = hoveredCandle === candle;

            return (
              <g 
                key={candle.time + '-' + idx}
                className="cursor-pointer transition-opacity"
                onMouseEnter={() => setHoveredCandle(candle)}
                onClick={() => onSelectCandle && onSelectCandle(candle)}
              >
                {/* Candle Wick */}
                <line
                  x1={centerX}
                  y1={highY}
                  x2={centerX}
                  y2={lowY}
                  stroke={color}
                  strokeWidth={isHovered ? '2' : '1.2'}
                />

                {/* Candle Body */}
                <rect
                  x={x}
                  y={topBody}
                  width={candleBarWidth}
                  height={bodyHeight}
                  fill={isBull ? '#10b981' : '#f43f5e'}
                  rx="1"
                  className={isHovered ? 'stroke-white stroke-1' : ''}
                />

                {/* Invisible hover capture target */}
                <rect
                  x={chartPadding.left + idx * candleSpacing}
                  y={chartPadding.top}
                  width={candleSpacing}
                  height={chartHeight + 40}
                  fill="transparent"
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Date timeline labels at bottom */}
      <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono mt-1 px-2 border-t border-slate-800/60 pt-2">
        <span>{candles[0]?.time}</span>
        <span>{candles[Math.floor(candles.length / 2)]?.time}</span>
        <span className="text-slate-400 font-semibold">{candles[candles.length - 1]?.time} (Live)</span>
      </div>
    </div>
  );
};
