import React from 'react';
import { 
  Play, 
  Pause, 
  FastForward, 
  RotateCcw, 
  Zap, 
  AlertTriangle,
  Compass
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
  onChangeSpeed
}) => {
  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 shadow-lg flex flex-wrap items-center justify-between gap-3 text-sm">
      {/* Play / Step / Fast Forward buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={onTogglePlay}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold text-xs tracking-wide transition shadow-sm ${
            isPlaying 
              ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold' 
              : 'bg-emerald-500 hover:bg-emerald-600 text-white'
          }`}
        >
          {isPlaying ? <Pause size={14} className="fill-current" /> : <Play size={14} className="fill-current" />}
          {isPlaying ? 'PAUSE MARKET' : 'RESUME TICK'}
        </button>

        <button
          onClick={onStepForward}
          disabled={isPlaying}
          className="flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium disabled:opacity-40 transition"
          title="Step forward by exactly 1 market candle"
        >
          <span>Step 1D</span>
        </button>

        <button
          onClick={onFastForward5x}
          className="flex items-center gap-1 px-3 py-2 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/30 text-xs font-medium transition"
          title="Fast-forward simulation by 5 trading periods"
        >
          <FastForward size={14} />
          <span>Fast +5D</span>
        </button>

        <button
          onClick={onResetMarket}
          className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-rose-400 transition"
          title="Reset chart and simulation state"
        >
          <RotateCcw size={14} />
        </button>
      </div>

      {/* Speed Selector */}
      <div className="flex items-center gap-1.5 bg-slate-950/60 p-1 rounded-lg border border-slate-800 text-xs">
        <span className="text-slate-500 px-2 text-[11px] font-mono">Speed:</span>
        {[
          { label: '1x (2.5s)', speed: 2500 },
          { label: '2x (1.2s)', speed: 1200 },
          { label: '5x (0.5s)', speed: 500 }
        ].map(item => (
          <button
            key={item.speed}
            onClick={() => onChangeSpeed(item.speed)}
            className={`px-2 py-1 rounded text-[11px] font-medium transition ${
              simulationSpeedMs === item.speed
                ? 'bg-indigo-600 text-white font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Market Regime Switcher */}
      <div className="flex items-center gap-2">
        <span className="text-slate-400 text-xs flex items-center gap-1">
          <Compass size={13} className="text-indigo-400" />
          <span>Regime:</span>
        </span>
        <select
          value={currentRegime}
          onChange={(e) => onChangeRegime(e.target.value as MarketRegime)}
          className="bg-slate-950 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-indigo-500"
        >
          <option value="BULL">🚀 Bull Trend (Rally)</option>
          <option value="BEAR">📉 Bear Market (Downtrend)</option>
          <option value="CRASH">💥 Macro Crash / Black Swan</option>
          <option value="HIGH_VOLATILITY">⚡ High Volatility Whipsaw</option>
          <option value="SIDEWAYS">↔️ Sideways Consolidation</option>
          <option value="EARNINGS_BREAKOUT">🎯 Earnings Gap Up</option>
        </select>
      </div>
    </div>
  );
};
