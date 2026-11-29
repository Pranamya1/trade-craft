import React, { useEffect, useRef, useState } from 'react';
import { 
  createChart, 
  ColorType, 
  IChartApi, 
  ISeriesApi, 
  CandlestickData, 
  HistogramData,
  CrosshairMode,
  CandlestickSeries,
  HistogramSeries
} from 'lightweight-charts';
import { StockQuote, Candle } from '../types/market';
import { BarChart2, TrendingUp, TrendingDown, Layers, Crosshair } from 'lucide-react';

interface TradingViewChartProps {
  stock: StockQuote;
  entryPrice?: number;
  stopLoss?: number;
  takeProfit?: number;
  height?: number;
  isDark?: boolean;
}

export const CandlestickChart: React.FC<TradingViewChartProps> = ({
  stock,
  entryPrice,
  stopLoss,
  takeProfit,
  height = 430,
  isDark = false
}) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const priceLinesRef = useRef<any[]>([]);
  const [activeLegend, setActiveLegend] = useState<Candle | null>(null);
  const [timeframe, setTimeframe] = useState<'15M' | '1H' | '1D'>('1D');

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const bgColor = isDark ? '#0f141e' : '#ffffff';
    const gridColor = isDark ? '#1e293b' : '#f1f5f9';
    const textColor = isDark ? '#94a3b8' : '#64748b';

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: bgColor },
        textColor,
        fontSize: 11,
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
      },
      grid: {
        vertLines: { color: gridColor },
        horzLines: { color: gridColor }
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: isDark ? '#475569' : '#cbd5e1',
          width: 1,
          style: 3,
          labelBackgroundColor: isDark ? '#1e293b' : '#0f172a'
        },
        horzLine: {
          color: isDark ? '#475569' : '#cbd5e1',
          width: 1,
          style: 3,
          labelBackgroundColor: isDark ? '#1e293b' : '#0f172a'
        }
      },
      rightPriceScale: {
        borderColor: gridColor,
        scaleMargins: { top: 0.1, bottom: 0.25 }
      },
      timeScale: {
        borderColor: gridColor,
        timeVisible: true,
        secondsVisible: false
      },
      width: chartContainerRef.current.clientWidth,
      height
    });

    chartRef.current = chart;

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#10b981',
      downColor: '#f43f5e',
      borderUpColor: '#10b981',
      borderDownColor: '#f43f5e',
      wickUpColor: '#10b981',
      wickDownColor: '#f43f5e'
    });
    candleSeriesRef.current = candleSeries;

    const volumeSeries = chart.addSeries(HistogramSeries, {
      color: isDark ? '#334155' : '#cbd5e1',
      priceFormat: { type: 'volume' },
      priceScaleId: ''
    });
    volumeSeries.priceScale().applyOptions({
      scaleMargins: { top: 0.78, bottom: 0 }
    });
    volumeSeriesRef.current = volumeSeries;

    // ResizeObserver keeps chart responsive on any container size change
    const resizeObserver = new ResizeObserver(() => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth
        });
      }
    });
    resizeObserver.observe(chartContainerRef.current);

    chart.subscribeCrosshairMove((param) => {
      if (!param || !param.time || !param.seriesData) {
        setActiveLegend(null);
        return;
      }
      const data = param.seriesData.get(candleSeries) as any;
      if (data) {
        setActiveLegend({
          time: param.time as string,
          open: data.open,
          high: data.high,
          low: data.low,
          close: data.close,
          volume: 0
        });
      }
    });

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, [height, isDark]);

  useEffect(() => {
    if (!candleSeriesRef.current || !volumeSeriesRef.current || !stock.candles) return;

    const visibleCandles =
      timeframe === '15M'
        ? stock.candles.slice(-25)
        : timeframe === '1H'
        ? stock.candles.slice(-45)
        : stock.candles;

    const chartData: CandlestickData[] = visibleCandles.map(c => ({
      time: c.time,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close
    }));

    const volumeData: HistogramData[] = visibleCandles.map(c => ({
      time: c.time,
      value: c.volume,
      color: c.close >= c.open ? 'rgba(16, 185, 129, 0.3)' : 'rgba(244, 63, 94, 0.3)'
    }));

    candleSeriesRef.current.setData(chartData);
    volumeSeriesRef.current.setData(volumeData);

    // Clear previous price lines so they don't stack on every tick
    priceLinesRef.current.forEach(line => {
      try { candleSeriesRef.current?.removePriceLine(line); } catch { /* ignore */ }
    });
    priceLinesRef.current = [];

    if (entryPrice) {
      priceLinesRef.current.push(
        candleSeriesRef.current.createPriceLine({
          price: entryPrice,
          color: '#0284c7',
          lineWidth: 1,
          lineStyle: 2,
          axisLabelVisible: true,
          title: 'POS AVG'
        })
      );
    }

    if (stopLoss) {
      priceLinesRef.current.push(
        candleSeriesRef.current.createPriceLine({
          price: stopLoss,
          color: '#f43f5e',
          lineWidth: 1,
          lineStyle: 1,
          axisLabelVisible: true,
          title: 'STOP LOSS'
        })
      );
    }

    if (takeProfit) {
      priceLinesRef.current.push(
        candleSeriesRef.current.createPriceLine({
          price: takeProfit,
          color: '#10b981',
          lineWidth: 1,
          lineStyle: 1,
          axisLabelVisible: true,
          title: 'TARGET'
        })
      );
    }

    if (chartRef.current) {
      chartRef.current.timeScale().fitContent();
    }
  }, [stock, entryPrice, stopLoss, takeProfit, timeframe]);

  const latest = stock.candles[stock.candles.length - 1];
  const display = activeLegend || latest;

  return (
    <div className="w-full bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col">
      {/* Top Instrument Header Strip */}
      <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-baseline gap-2">
            <span className="font-extrabold text-slate-900 dark:text-slate-100 text-sm tracking-tight">{stock.symbol}</span>
            <span className="text-xs text-slate-500 hidden sm:inline">{stock.name}</span>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {stock.sector}
          </span>

          {/* Timeframe pill switches */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-900 rounded-lg p-0.5 border border-slate-200/60 dark:border-slate-800 ml-1">
            {(['15M', '1H', '1D'] as const).map(tf => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-0.5 rounded-md text-[10px] font-semibold transition ${
                  timeframe === tf ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        {/* Real-time OHLC Legend */}
        {display && (
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <div><span className="text-slate-400">O:</span> <span className="text-slate-800 dark:text-slate-200 font-semibold">{display.open.toFixed(2)}</span></div>
            <div><span className="text-slate-400">H:</span> <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{display.high.toFixed(2)}</span></div>
            <div><span className="text-slate-400">L:</span> <span className="text-rose-600 dark:text-rose-400 font-semibold">{display.low.toFixed(2)}</span></div>
            <div><span className="text-slate-400">C:</span> <span className={display.close >= display.open ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-rose-600 dark:text-rose-400 font-bold'}>{display.close.toFixed(2)}</span></div>
          </div>
        )}

        <div className="flex items-center gap-3 font-mono text-[11px] text-slate-500">
          <div className="hidden sm:block">
            <span className="text-slate-400">Day H/L:</span>{' '}
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">₹{stock.dayHigh.toFixed(1)}</span>
            <span className="text-slate-400 mx-0.5">/</span>
            <span className="text-rose-600 dark:text-rose-400 font-semibold">₹{stock.dayLow.toFixed(1)}</span>
          </div>
          <div>
            <span>Vol: </span>
            <span className="text-slate-700 dark:text-slate-300 font-semibold">{(stock.volume / 1000).toFixed(0)}K</span>
          </div>
        </div>
      </div>

      {/* TradingView Canvas Mount */}
      <div ref={chartContainerRef} className="w-full relative cursor-crosshair" />
    </div>
  );
};
