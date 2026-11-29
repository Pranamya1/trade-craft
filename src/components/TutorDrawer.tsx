import React from 'react';
import { TutorAdvice } from '../types/market';
import { 
  X, 
  AlertTriangle, 
  CheckCircle, 
  Info, 
  ShieldAlert, 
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
        return <ShieldAlert className="text-rose-500" size={18} />;
      case 'warning':
        return <AlertTriangle className="text-amber-500" size={18} />;
      case 'success':
        return <CheckCircle className="text-emerald-500" size={18} />;
      default:
        return <Info className="text-sky-500" size={18} />;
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
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white dark:bg-[#0f141e] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col" style={{ animation: 'slideInFromRight 0.25s ease-out' }}>
      {/* Header */}
      <div className="p-4 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-900 flex items-center justify-center text-sky-600 dark:text-sky-400">
            <BrainCircuit size={18} />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-1.5">
              <span>TradeCraft AI Coach</span>
              <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-sky-100 dark:bg-sky-950/80 text-sky-700 dark:text-sky-300">
                Live
              </span>
            </h3>
            <p className="text-[11px] text-slate-500">Objective, non-judgmental execution feedback</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
        >
          <X size={18} />
        </button>
      </div>

      {/* Main Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {currentAdvice ? (
          <div className="space-y-4">
            <div className={`p-4 rounded-xl border ${
              currentAdvice.severity === 'alert'
                ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60'
                : currentAdvice.severity === 'warning'
                ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60'
                : currentAdvice.severity === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60'
                : 'bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900/60'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 shadow-xs border border-slate-200/60 dark:border-slate-800">
                  {getCategoryBadge(currentAdvice.category)}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {new Date(currentAdvice.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <div className="flex items-start gap-2.5 mt-1">
                <div className="mt-0.5">{getSeverityIcon(currentAdvice.severity)}</div>
                <div className="flex-1">
                  <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm leading-snug">{currentAdvice.title}</h4>
                  {currentAdvice.triggerContext && (
                    <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                      Context: {currentAdvice.triggerContext}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-sky-800 dark:text-sky-300">
                <Lightbulb size={14} className="text-amber-500" />
                <span>Coach Evaluation</span>
              </div>
              <p>{currentAdvice.message}</p>
            </div>

            {currentAdvice.metrics && (
              <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3 grid grid-cols-2 gap-2 text-xs">
                {currentAdvice.metrics.concentrationPercent !== undefined && (
                  <div>
                    <span className="text-slate-500 block text-[10px]">Position Allocation:</span>
                    <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                      {currentAdvice.metrics.concentrationPercent.toFixed(1)}%
                    </span>
                  </div>
                )}
                {currentAdvice.metrics.suggestedStopLoss !== undefined && (
                  <div>
                    <span className="text-slate-500 block text-[10px]">Suggested Stop-Loss:</span>
                    <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                      ₹{currentAdvice.metrics.suggestedStopLoss.toFixed(2)}
                    </span>
                  </div>
                )}
                {currentAdvice.metrics.riskPercent !== undefined && (
                  <div>
                    <span className="text-slate-500 block text-[10px]">Max Risk Per Share:</span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {currentAdvice.metrics.riskPercent.toFixed(1)}%
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12 text-slate-400 space-y-2">
            <BrainCircuit size={36} className="mx-auto text-slate-300 dark:text-slate-700" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Coach is listening</p>
            <p className="text-xs max-w-xs mx-auto text-slate-500">
              Execute a trade or toggle Stop-Loss risk brackets on the trading desk to receive live coaching feedback.
            </p>
          </div>
        )}

        {adviceHistory.length > 1 && (
          <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
            <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
              Audit History ({adviceHistory.length})
            </h5>
            <div className="space-y-1.5">
              {adviceHistory.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onSelectHistoricalAdvice(item)}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs transition flex items-center justify-between ${
                    currentAdvice?.id === item.id
                      ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-400 text-slate-900 dark:text-white font-semibold'
                      : 'bg-white dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    {getSeverityIcon(item.severity)}
                    <span className="truncate">{item.title}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono ml-2 flex-shrink-0">
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="p-3 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-500 text-center font-mono">
        Educational AI Tutor • Deterministic Math Engine
      </div>
    </div>
  );
};
