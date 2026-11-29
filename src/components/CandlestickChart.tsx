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
}

export const CandlestickChart: React.FC<TradingViewChartProps> = ({
  stock,
  entryPrice,
  stopLoss,
  takeProfit,
  height = 420
}) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const [activeLegend, setActiveLegend] = useState<Candle | null>(null);
  const [timeframe, setTimeframe] = useState<'1D' | '1H' | '15M'>('1D');

  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Initialize TradingView Lightweight Chart
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#0b0f19' },
        textColor: '#94a3b8',
        fontSize: 11,
        fontFamily: "'JetBrains Mono', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      },
      grid: {
        vertLines: { color: '#161e2e' },
        horzLines: { color: '#161e2e' }
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: '#475569',
          width: 1,
          style: 3,
          labelBackgroundColor: '#1e293b'
        },
        horzLine: {
          color: '#475569',
          width: 1,
          style: 3,
          labelBackgroundColor: '#1e293b'
        }
      },
      rightPriceScale: {
        borderColor: '#1e293b',
        scaleMargins: {
          top: 0.1,
          bottom: 0.25
        }
      },
      timeScale: {
        borderColor: '#1e293b',
        timeVisible: true,
        secondsVisible: false
      },
      handleScroll: { vertTouchDrag: false },
      width: chartContainerRef.current.clientWidth,
      height
    });

    chartRef.current = chart;

    // Candlestick Series (Professional Green/Red Palette)
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#10b981',
      downColor: '#f43f5e',
      borderUpColor: '#10b981',
      borderDownColor: '#f43f5e',
      wickUpColor: '#10b981',
      wickDownColor: '#f43f5e'
    });
    candleSeriesRef.current = candleSeries;

    // Volume Histogram Series
    const volumeSeries = chart.addSeries(HistogramSeries, {
      color: '#334155',
      priceFormat: {
        type: 'volume'
      },
      priceScaleId: '' // overlay
    });
    volumeSeriesRef.current = volumeSeries;

    // Resize handler
    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth
        });
      }
    };
    window.addEventListener('resize', handleResize);

    // Crosshair move subscriber for real-time OHLC legend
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
      window.removeEventListener('resize', handleResize);
      chart.remove();
      chartRef.current = null;
    };
  }, [height]);

  // Update Data & Overlays when stock changes
  useEffect(() => {
    if (!candleSeriesRef.current || !volumeSeriesRef.current || !stock.candles) return;

    // Format data for lightweight-charts
    const chartData: CandlestickData[] = stock.candles.map(c => ({
      time: c.time,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close
    }));

    const volumeData: HistogramData[] = stock.candles.map(c => ({
      time: c.time,
      value: c.volume,
      color: c.close >= c.open ? 'rgba(16, 185, 129, 0.25)' : 'rgba(244, 63, 94, 0.25)'
    }));

    candleSeriesRef.current.setData(chartData);
    volumeSeriesRef.current.setData(volumeData);

    // Apply Price Lines for Entry, StopLoss, and TakeProfit
    if (entryPrice) {
      candleSeriesRef.current.createPriceLine({
        price: entryPrice,
        color: '#38bdf8',
        lineWidth: 1,
        lineStyle: 2,
        axisLabelVisible: true,
        title: 'POS AVG'
      });
    }

    if (stopLoss) {
      candleSeriesRef.current.createPriceLine({
        price: stopLoss,
        color: '#f43f5e',
        lineWidth: 1,
        lineStyle: 1,
        axisLabelVisible: true,
        title: 'STOP LOSS'
      });
    }

    if (takeProfit) {
      candleSeriesRef.current.createPriceLine({
        price: takeProfit,
        color: '#10b981',
        lineWidth: 1,
        lineStyle: 1,
        axisLabelVisible: true,
        title: 'TARGET'
      });
    }

    if (chartRef.current) {
      chartRef.current.timeScale().fitContent();
    }
  }, [stock, entryPrice, stopLoss, takeProfit]);

  const latest = stock.candles[stock.candles.length - 1];
  const display = activeLegend || latest;

  return (
    <div className="w-full bg-[#0b0f19] border border-slate-800/80 rounded-lg overflow-hidden shadow-2xl flex flex-col">
      {/* Top Professional Instrument Header Strip */}
      <div className="px-4 py-2.5 bg-[#0f1422] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-100 text-sm tracking-wide font-mono">{stock.symbol}</span>
            <span className="text-[11px] text-slate-400 font-sans">{stock.name}</span>
          </div>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-slate-800 text-slate-300">
            NSE EQ
          </span>

          {/* Timeframe pill switches */}
          <div className="flex items-center bg-slate-900 rounded p-0.5 border border-slate-800 ml-2">
            {(['15M', '1H', '1D'] as const).map(tf => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2 py-0.5 rounded text-[10px] font-mono transition ${
                  timeframe === tf ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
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
            <div><span className="text-slate-500">O</span> <span className="text-slate-200">{display.open.toFixed(2)}</span></div>
            <div><span className="text-slate-500">H</span> <span className="text-emerald-400">{display.high.toFixed(2)}</span></div>
            <div><span className="text-slate-500">L</span> <span className="text-rose-400">{display.low.toFixed(2)}</span></div>
            <div><span className="text-slate-500">C</span> <span className={display.close >= display.open ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>{display.close.toFixed(2)}</span></div>
          </div>
        )}

        <div className="flex items-center gap-2 font-mono text-[11px]">
          <span className="text-slate-500">Vol:</span>
          <span className="text-slate-300">{(stock.volume / 1000).toFixed(0)}K</span>
        </div>
      </div>

      {/* TradingView Canvas Mount */}
      <div ref={chartContainerRef} className="w-full relative cursor-crosshair" />
    </div>
  );
};
