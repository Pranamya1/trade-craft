import React from 'react';
import {
  Play,
  Pause,
  FastForward,
  RotateCcw,
  Compass,
  ChevronRight
} from 'lucide-react';
import { MarketRegime } from '../types/market';

interface SimulationControlsProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStepForward: () => void;
  onFastForward5x: () => void;
  onResetMarket: () => void;
  currentRegime: MarketRegime;
  onChangeRegime: (regime: MarketRegime) => void;
  simulationSpeedMs: number;
  onChangeSpeed: (ms: number) => void;
  candleCount?: number;
}

export const SimulationControls: React.FC<SimulationControlsProps> = ({
  isPlaying,
  onTogglePlay,
  onStepForward,
  onFastForward5x,
  onResetMarket,
  currentRegime,
  onChangeRegime,
  simulationSpeedMs,
  onChangeSpeed,
  candleCount = 0
}) => {
  return (
    <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-xl px-4 py-2.5 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">

      {/* Playback Controls */}
      <div className="flex items-center gap-2">
        {/* Play / Pause */}
        <button
          onClick={onTogglePlay}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-bold text-xs tracking-wide transition shadow-sm active:scale-95 ${
            isPlaying
              ? 'bg-amber-500 hover:bg-amber-600 text-slate-950'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
          }`}
        >
          {isPlaying ? <Pause size={13} className="fill-current" /> : <Play size={13} className="fill-current" />}
          <span>{isPlaying ? 'PAUSE' : 'PLAY'}</span>
        </button>

        {/* Step 1 */}
        <button
          onClick={onStepForward}
          disabled={isPlaying}
          className="flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold transition disabled:opacity-40 active:scale-95"
          title="Step 1 candle forward"
        >
          <ChevronRight size={13} />
          <span>+1D</span>
        </button>

        {/* Fast forward */}
        <button
          onClick={onFastForward5x}
          className="flex items-center gap-1 px-3 py-2 rounded-lg bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-900 font-semibold transition active:scale-95"
          title="Fast-forward 5 candles"
        >
          <FastForward size={13} />
          <span>+5D</span>
        </button>

        {/* Reset */}
        <button
          onClick={onResetMarket}
          className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition active:scale-95"
          title="Reset market & portfolio"
        >
          <RotateCcw size={14} />
        </button>

        {/* Candle counter badge */}
        {candleCount > 0 && (
          <span className="hidden sm:inline text-[11px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg">
            +{candleCount} candles
          </span>
        )}
      </div>

      {/* Speed Selector */}
      <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200/80 dark:border-slate-800 text-[11px] font-mono">
        <span className="text-slate-400 px-2">Speed:</span>
        {[
          { label: '1×', speed: 2500 },
          { label: '2×', speed: 1200 },
          { label: '5×', speed: 500 },
          { label: '10×', speed: 250 },
        ].map(item => (
          <button
            key={item.speed}
            onClick={() => onChangeSpeed(item.speed)}
            className={`px-2.5 py-0.5 rounded font-bold transition ${
              simulationSpeedMs === item.speed
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Market Regime */}
      <div className="flex items-center gap-2">
        <span className="text-slate-500 flex items-center gap-1 text-[11px] font-semibold">
          <Compass size={13} className="text-sky-600 dark:text-sky-400" />
          Regime:
        </span>
        <select
          value={currentRegime}
          onChange={e => onChangeRegime(e.target.value as MarketRegime)}
          className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold focus:outline-none focus:border-sky-500 cursor-pointer"
        >
          <option value="BULL">🚀 Bull Trend</option>
          <option value="BEAR">📉 Bear Market</option>
          <option value="CRASH">💥 Macro Crash</option>
          <option value="HIGH_VOLATILITY">⚡ High Volatility</option>
          <option value="SIDEWAYS">↔️ Sideways</option>
          <option value="EARNINGS_BREAKOUT">🎯 Earnings Breakout</option>
        </select>

        {/* Regime indicator dot */}
        <span className={`w-2 h-2 rounded-full ${
          currentRegime === 'BULL' || currentRegime === 'EARNINGS_BREAKOUT' ? 'bg-emerald-500 animate-pulse'
          : currentRegime === 'BEAR' || currentRegime === 'CRASH' ? 'bg-rose-500 animate-pulse'
          : 'bg-amber-400 animate-pulse'
        }`} />
      </div>
    </div>
  );
};
