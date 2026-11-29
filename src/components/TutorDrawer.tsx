import React from 'react';
import { TutorAdvice } from '../types/market';
import { 
  Bot, 
  X, 
  AlertTriangle, 
  CheckCircle, 
  Info, 
  ShieldAlert, 
  Sparkles, 
  TrendingUp,
  BrainCircuit,
  Lightbulb
} from 'lucide-react';

interface TutorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  advice: TutorAdvice | null;
  adviceHistory: TutorAdvice[];
  onSelectHistoricalAdvice: (adv: TutorAdvice) => void;
}

export const TutorDrawer: React.FC<TutorDrawerProps> = ({
  isOpen,
  onClose,
  advice,
  adviceHistory,
  onSelectHistoricalAdvice
}) => {
  if (!isOpen) return null;

  const currentAdvice = advice || adviceHistory[0];

  const getSeverityIcon = (sev: TutorAdvice['severity']) => {
    switch (sev) {
      case 'alert':
        return <ShieldAlert className="text-rose-400" size={20} />;
      case 'warning':
        return <AlertTriangle className="text-amber-400" size={20} />;
      case 'success':
        return <CheckCircle className="text-emerald-400" size={20} />;
      default:
        return <Info className="text-indigo-400" size={20} />;
    }
  };

  const getCategoryBadge = (cat: TutorAdvice['category']) => {
    const map: Record<string, string> = {
      RISK_MANAGEMENT: 'Risk Discipline',
      EXECUTION: 'Trade Mechanics',
      PSYCHOLOGY: 'Trader Psychology',
      MOMENTUM: 'Trend & Momentum',
      PORTFOLIO_DIVERSITY: 'Portfolio Allocation'
    };
    return map[cat] || cat;
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col transition-all duration-300">
      {/* Header */}
      <div className="p-4 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <BrainCircuit size={18} />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 text-sm flex items-center gap-1.5">
              <span>TradeCraft AI Tutor</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/20 text-indigo-300">
                Live Coach
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">Objective, non-judgmental market learning</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X size={18} />
        </button>
      </div>

      {/* Main Drawer Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {currentAdvice ? (
          <div className="space-y-4">
            {/* Advice Header Card */}
            <div className={`p-4 rounded-xl border ${
              currentAdvice.severity === 'alert'
                ? 'bg-rose-950/20 border-rose-500/40'
                : currentAdvice.severity === 'warning'
                ? 'bg-amber-950/20 border-amber-500/40'
                : currentAdvice.severity === 'success'
                ? 'bg-emerald-950/20 border-emerald-500/40'
                : 'bg-indigo-950/20 border-indigo-500/40'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-950/60 text-slate-300 border border-slate-800">
                  {getCategoryBadge(currentAdvice.category)}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {new Date(currentAdvice.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </div>

              <div className="flex items-start gap-3 mt-1">
                <div className="mt-0.5">{getSeverityIcon(currentAdvice.severity)}</div>
                <div className="flex-1">
                  <h4 className="font-bold text-slate-100 text-sm leading-snug">{currentAdvice.title}</h4>
                  {currentAdvice.triggerContext && (
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                      Context: {currentAdvice.triggerContext}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Explanation Prose */}
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 text-xs sm:text-sm text-slate-300 leading-relaxed space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-300 mb-1">
                <Lightbulb size={14} className="text-amber-400" />
                <span>Tutor Evaluation</span>
              </div>
              <p>{currentAdvice.message}</p>
            </div>

            {/* Structured Quant Metrics if available */}
            {currentAdvice.metrics && (
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 grid grid-cols-2 gap-2 text-xs">
                {currentAdvice.metrics.concentrationPercent !== undefined && (
                  <div>
                    <span className="text-slate-500 block text-[10px]">Position Allocation:</span>
                    <span className="font-mono font-bold text-amber-400">
                      {currentAdvice.metrics.concentrationPercent.toFixed(1)}%
                    </span>
                  </div>
                )}
                {currentAdvice.metrics.suggestedStopLoss !== undefined && (
                  <div>
                    <span className="text-slate-500 block text-[10px]">Suggested Stop-Loss:</span>
                    <span className="font-mono font-bold text-rose-400">
                      ₹{currentAdvice.metrics.suggestedStopLoss.toFixed(2)}
                    </span>
                  </div>
                )}
                {currentAdvice.metrics.riskPercent !== undefined && (
                  <div>
                    <span className="text-slate-500 block text-[10px]">Max Risk Per Share:</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {currentAdvice.metrics.riskPercent.toFixed(1)}%
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12 text-slate-500 space-y-2">
            <Bot size={36} className="mx-auto text-slate-600 opacity-60" />
            <p className="text-sm font-medium">No alerts yet</p>
            <p className="text-xs max-w-xs mx-auto">
              Execute a trade, set stop-losses, or adjust position sizing to trigger interactive AI coaching feedback!
            </p>
          </div>
        )}

        {/* Advice Timeline / Log */}
        {adviceHistory.length > 1 && (
          <div className="border-t border-slate-800 pt-4">
            <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Session Coaching Log ({adviceHistory.length})
            </h5>
            <div className="space-y-2">
              {adviceHistory.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onSelectHistoricalAdvice(item)}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs transition flex items-center justify-between ${
                    currentAdvice?.id === item.id
                      ? 'bg-indigo-600/15 border-indigo-500/50 text-white'
                      : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    {getSeverityIcon(item.severity)}
                    <span className="truncate font-medium">{item.title}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono ml-2 flex-shrink-0">
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer Notice */}
      <div className="p-3 bg-slate-950/80 border-t border-slate-800 text-[11px] text-slate-500 text-center font-mono">
        Educational AI Tutor • Grounded in Deterministic Math
      </div>
    </div>
  );
};
