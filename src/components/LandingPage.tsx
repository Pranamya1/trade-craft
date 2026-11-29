import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown,
  ShieldCheck, 
  BrainCircuit, 
  BarChart3, 
  BookOpen, 
  ArrowRight, 
  CheckCircle2, 
  Compass, 
  RotateCcw,
  Target,
  AlertTriangle,
  ChevronRight,
  Shield,
  Layers,
  Terminal,
  Activity
} from 'lucide-react';
import { UserProfile } from '../types/market';

interface LandingPageProps {
  onStartTrading: () => void;
  onExploreCurriculum: () => void;
  onExploreScenarios: () => void;
  onOpenAuth: () => void;
  currentUser?: UserProfile | null;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartTrading,
  onExploreCurriculum,
  onExploreScenarios,
  onOpenAuth,
  currentUser
}) => {
  const [selectedRegime, setSelectedRegime] = useState<'BULL' | 'BEAR' | 'CRASH'>('BULL');
  const [simPrice, setSimPrice] = useState<number>(2840.50);
  const [simPnl, setSimPnl] = useState<number>(+450);

  useEffect(() => {
    const timer = setInterval(() => {
      const step = selectedRegime === 'BULL' ? (Math.random() * 5 - 1.5) : selectedRegime === 'BEAR' ? (Math.random() * 3 - 4.5) : (Math.random() * 6 - 12);
      setSimPrice(prev => {
        const next = Math.round((prev + step) * 10) / 10;
        setSimPnl(Math.round((next - 2800) * 15));
        return next;
      });
    }, 1200);
    return () => clearInterval(timer);
  }, [selectedRegime]);

  const tickerList = [
    { sym: 'NIFTY 50', price: '24,350.10', chg: '+0.82%', up: true },
    { sym: 'RELIANCE', price: '2,840.50', chg: '+1.15%', up: true },
    { sym: 'HDFCBANK', price: '1,680.25', chg: '+0.91%', up: true },
    { sym: 'TCS', price: '4,120.00', chg: '-0.72%', up: false },
    { sym: 'INFY', price: '1,855.00', chg: '+1.40%', up: true },
    { sym: 'TATAMOTORS', price: '940.80', chg: '-2.51%', up: false },
    { sym: 'ZOMATO', price: '245.50', chg: '+3.94%', up: true }
  ];

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      {/* 1. Institutional Top Navigation */}
      <header className="sticky top-0 z-50 bg-[#0b0e17]/90 backdrop-blur border-b border-slate-800/80 px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={onStartTrading}>
            <div className="w-8 h-8 rounded bg-indigo-600 flex items-center justify-center text-white font-mono font-bold text-sm shadow-sm">
              TC
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-white font-mono">TradeCraft</span>
              <span className="ml-2 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                Paper Trading Terminal
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-mono text-slate-400">
            <a href="#features" className="hover:text-slate-200 transition">TERMINAL</a>
            <a href="#regimes" className="hover:text-slate-200 transition">REGIMES</a>
            <a href="#curriculum" className="hover:text-slate-200 transition">CURRICULUM</a>
            <a href="#tutor" className="hover:text-slate-200 transition">COACH</a>
          </nav>

          <div className="flex items-center gap-3">
            {currentUser ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-300 hidden sm:inline">{currentUser.name}</span>
                <button
                  onClick={onStartTrading}
                  className="px-3.5 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <span>Launch Terminal</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={onOpenAuth}
                  className="px-3 py-1.5 rounded text-slate-300 hover:text-white text-xs font-mono transition"
                >
                  Log In
                </button>
                <button
                  onClick={onOpenAuth}
                  className="px-3.5 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <span>Open Account</span>
                  <ArrowRight size={13} />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. Low-latency Market Ticker Bar */}
      <div className="w-full bg-[#0a0d15] border-b border-slate-800/80 py-1.5 overflow-hidden flex items-center text-xs font-mono">
        <div className="animate-ticker flex items-center gap-8">
          {[...tickerList, ...tickerList].map((t, idx) => (
            <div key={idx} className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-slate-400 font-semibold">{t.sym}</span>
              <span className="text-slate-200">₹{t.price}</span>
              <span className={`text-[10px] ${t.up ? 'text-emerald-400' : 'text-rose-400'}`}>
                {t.up ? '▲' : '▼'} {t.chg}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Hero Section: Terminal Aesthetic */}
      <section className="pt-16 pb-20 px-6 max-w-6xl mx-auto w-full space-y-12">
        <div className="text-center space-y-5 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#0f1422] border border-slate-800 text-[11px] font-mono text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>₹1,00,000 Sandbox Equity • Deterministic Execution Math</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-100 tracking-tight leading-[1.15]">
            Professional Market Simulation <br />
            <span className="text-indigo-400 font-mono">Without Real-Money Drawdown.</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-2xl mx-auto">
            Trade with real order types, calculate true slippage & STT taxes, replay volatility regimes, and receive objective post-trade audits on concentration and risk sizing.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={currentUser ? onStartTrading : onOpenAuth}
              className="px-6 py-3 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition"
            >
              <span>Launch Paper Trading Desk</span>
              <ArrowRight size={14} />
            </button>
            <button
              onClick={onExploreCurriculum}
              className="px-5 py-3 rounded bg-[#0f1422] hover:bg-slate-800 border border-slate-800 text-slate-300 font-mono text-xs font-semibold transition"
            >
              View 6-Module Curriculum
            </button>
          </div>
        </div>

        {/* 4. Realistic Terminal Window Preview */}
        <div className="bg-[#0b0f19] border border-slate-800 rounded-lg overflow-hidden shadow-2xl">
          {/* Terminal Titlebar */}
          <div className="bg-[#0f1422] px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
              </div>
              <span className="text-slate-400">tradecraft-terminal://nse/equity/RELIANCE</span>
            </div>

            {/* Quick Regime Stress Tester */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 text-[10px]">REGIME:</span>
              {(['BULL', 'BEAR', 'CRASH'] as const).map(reg => (
                <button
                  key={reg}
                  onClick={() => setSelectedRegime(reg)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono transition ${
                    selectedRegime === reg
                      ? reg === 'BULL' ? 'bg-emerald-600 text-white' : reg === 'BEAR' ? 'bg-amber-600 text-white' : 'bg-rose-600 text-white'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {reg}
                </button>
              ))}
            </div>
          </div>

          {/* Terminal Body */}
          <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center font-mono">
            {/* Left: Metrics & Quote */}
            <div className="md:col-span-7 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div>
                  <div className="text-xs text-slate-400">INSTRUMENT</div>
                  <div className="text-base font-bold text-slate-100">RELIANCE IND (NSE EQ)</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">LAST TRADED PRICE</div>
                  <div className={`text-xl font-bold ${simPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    ₹{simPrice.toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="p-2.5 bg-[#080b12] rounded border border-slate-800/80">
                  <div className="text-[10px] text-slate-500">Unrealized P&L</div>
                  <div className={`font-bold ${simPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {simPnl >= 0 ? '+' : ''}₹{simPnl.toFixed(2)}
                  </div>
                </div>
                <div className="p-2.5 bg-[#080b12] rounded border border-slate-800/80">
                  <div className="text-[10px] text-slate-500">Position Sizing</div>
                  <div className="text-slate-200 font-bold">15 Shares</div>
                </div>
                <div className="p-2.5 bg-[#080b12] rounded border border-slate-800/80">
                  <div className="text-[10px] text-slate-500">Stop-Loss</div>
                  <div className="text-rose-400 font-bold">₹2,698.00 (-5%)</div>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 font-sans">
                Real-time chart replay automatically monitors order book fills, slippage curves, and execution rules.
              </p>
            </div>

            {/* Right: AI Coach Output Box */}
            <div className="md:col-span-5 bg-[#080b12] rounded border border-slate-800 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs border-b border-slate-800/60 pb-2">
                <span className="text-indigo-400 font-bold flex items-center gap-1.5">
                  <Activity size={14} />
                  <span>DETERMINISTIC AUDIT</span>
                </span>
                <span className="text-[10px] text-slate-500">RISK ASSESSMENT</span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-300 font-sans">
                <p className="font-semibold text-slate-200">
                  {selectedRegime === 'BULL' 
                    ? "✓ Capital Concentration & Asymmetry verified" 
                    : selectedRegime === 'BEAR' 
                    ? "⚠ Downtrend detected. Pre-set stop-loss protects capital." 
                    : "⚡ Liquidity crash simulation active. Hedging rule enforced."}
                </p>
                <p className="text-[11px] text-slate-400">
                  "Position represents 4.2% of account equity with a 1:2.4 Risk-to-Reward ratio. Well within conservative portfolio rules."
                </p>
              </div>

              <button
                onClick={currentUser ? onStartTrading : onOpenAuth}
                className="w-full mt-2 py-2 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold transition"
              >
                Launch Live Simulator →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Core Platform Modules */}
      <section id="features" className="py-16 border-t border-slate-800/80 px-6 max-w-6xl mx-auto w-full space-y-10">
        <div className="text-left space-y-2">
          <div className="text-xs font-mono text-indigo-400 uppercase tracking-wider">SYSTEM MODULES</div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-100">
            Engineered for Practical Financial Competence
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-5 bg-[#0b0f19] border border-slate-800 rounded-lg space-y-3">
            <div className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center text-slate-300 font-mono text-xs">
              01
            </div>
            <h3 className="font-bold text-slate-100 text-sm font-mono">TradingView Candlestick Engine</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Official TradingView Lightweight Charts with crosshairs, custom volume histograms, and SMA indicators across live simulated price steps.
            </p>
          </div>

          <div id="tutor" className="p-5 bg-[#0b0f19] border border-slate-800 rounded-lg space-y-3">
            <div className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center text-slate-300 font-mono text-xs">
              02
            </div>
            <h3 className="font-bold text-slate-100 text-sm font-mono">Objective Post-Trade AI Audits</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Hard math calculates facts (allocation percentage, RRR ratio, fees, revenge sequences); the AI coach explains them without labeling normal losing trades as bad.
            </p>
          </div>

          <div id="regimes" className="p-5 bg-[#0b0f19] border border-slate-800 rounded-lg space-y-3">
            <div className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center text-slate-300 font-mono text-xs">
              03
            </div>
            <h3 className="font-bold text-slate-100 text-sm font-mono">Macro Regime Simulator</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Bull rallies, bear drawdowns, flash crash shocks, and sideways consolidation chops. Practice fast-forwarding time to evaluate strategy longevity.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Footer */}
      <footer className="border-t border-slate-800/80 bg-[#07090e] py-8 px-6 text-center text-xs font-mono text-slate-500">
        TradeCraft Paper Trading Platform • Strictly for educational simulation • Not a registered investment advisory
      </footer>
    </div>
  );
};
