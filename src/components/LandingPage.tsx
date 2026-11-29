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
  Sparkles, 
  Zap, 
  Play, 
  Target, 
  AlertTriangle, 
  RotateCcw,
  Sun,
  Moon,
  ChevronRight,
  Shield,
  Layers,
  Compass
} from 'lucide-react';
import { UserProfile } from '../types/market';

interface LandingPageProps {
  onStartTrading: () => void;
  onExploreCurriculum: () => void;
  onExploreScenarios: () => void;
  onOpenAuth: () => void;
  currentUser?: UserProfile | null;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartTrading,
  onExploreCurriculum,
  onExploreScenarios,
  onOpenAuth,
  currentUser,
  theme,
  onToggleTheme
}) => {
  // Live Mini-Sandbox Demo State
  const [simPrice, setSimPrice] = useState<number>(2840.50);
  const [hasStopLoss, setHasStopLoss] = useState<boolean>(true);
  const [shares, setShares] = useState<number>(15);
  const [pnl, setPnl] = useState<number>(+450);
  const [simRegime, setSimRegime] = useState<'NORMAL' | 'RALLY' | 'DIP'>('NORMAL');

  // Gentle auto-tick
  useEffect(() => {
    const timer = setInterval(() => {
      let delta = 0;
      if (simRegime === 'NORMAL') delta = (Math.random() * 6 - 2.8);
      else if (simRegime === 'RALLY') delta = (Math.random() * 8 - 1.5);
      else delta = (Math.random() * 4 - 8.5);

      setSimPrice(prev => {
        const next = Math.max(100, Math.round((prev + delta) * 10) / 10);
        setPnl(Math.round((next - 2810) * shares));
        return next;
      });
    }, 1400);

    return () => clearInterval(timer);
  }, [simRegime, shares]);

  const tickerData = [
    { name: 'NIFTY 50', val: '24,350.10', chg: '+0.82%', up: true },
    { name: 'RELIANCE', val: '₹2,840.50', chg: '+1.15%', up: true },
    { name: 'HDFC BANK', val: '₹1,680.25', chg: '+0.91%', up: true },
    { name: 'TCS', val: '₹4,120.00', chg: '-0.72%', up: false },
    { name: 'INFOSYS', val: '₹1,855.00', chg: '+1.40%', up: true },
    { name: 'TATA MOTORS', val: '₹940.80', chg: '-2.51%', up: false },
    { name: 'ZOMATO', val: '₹245.50', chg: '+3.94%', up: true }
  ];

  return (
    <div className="min-h-screen flex flex-col font-sans transition-colors duration-200 bg-[#f4f8fc] dark:bg-[#080b10] text-slate-900 dark:text-slate-100">
      {/* 1. Clean Top Navbar (Zerodha / Groww style) */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#0f141e]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-6 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={onStartTrading}>
            <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center text-white shadow-sm font-bold text-sm">
              <Zap size={18} className="fill-current" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white">TradeCraft</span>
              <span className="hidden sm:inline-block text-[11px] font-semibold text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 rounded-full border border-sky-100 dark:border-sky-900/50">
                Paper Trading
              </span>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <a href="#how-it-works" className="hover:text-sky-600 dark:hover:text-sky-400 transition">How It Works</a>
            <a href="#features" className="hover:text-sky-600 dark:hover:text-sky-400 transition">Terminal & Charting</a>
            <a href="#curriculum" className="hover:text-sky-600 dark:hover:text-sky-400 transition">Curriculum</a>
            <a href="#regimes" className="hover:text-sky-600 dark:hover:text-sky-400 transition">Market Regimes</a>
          </nav>

          {/* Actions: Theme Toggle + Auth */}
          <div className="flex items-center gap-3">
            {/* Theme Switcher Button */}
            <button
              onClick={onToggleTheme}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            {currentUser ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300 hidden sm:inline">
                  {currentUser.name}
                </span>
                <button
                  onClick={onStartTrading}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs transition shadow-sm flex items-center gap-1.5"
                >
                  <span>Go to Desk</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={onOpenAuth}
                  className="px-3.5 py-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition"
                >
                  Log In
                </button>
                <button
                  onClick={onOpenAuth}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs transition shadow-sm flex items-center gap-1.5"
                >
                  <span>Open Free Account</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 2. Low-Friction Market Ticker */}
      <div className="w-full bg-slate-50 dark:bg-[#0b0e17] border-b border-slate-200/80 dark:border-slate-800/80 py-2 overflow-hidden flex items-center text-xs">
        <div className="animate-ticker-smooth flex items-center gap-8">
          {[...tickerData, ...tickerData].map((t, i) => (
            <div key={i} className="flex items-center gap-2 font-mono whitespace-nowrap">
              <span className="font-semibold text-slate-700 dark:text-slate-300">{t.name}</span>
              <span className="text-slate-900 dark:text-slate-100">{t.val}</span>
              <span className={`text-[11px] font-medium ${t.up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {t.up ? '▲' : '▼'} {t.chg}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Hero Section (Clean, Airy, Human-Friendly) */}
      <section className="pt-16 pb-20 md:pt-24 md:pb-28 px-6 max-w-6xl mx-auto w-full space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 dark:bg-sky-950/60 border border-sky-100 dark:border-sky-900/50 text-xs font-semibold text-sky-800 dark:text-sky-300">
            <Sparkles size={14} className="text-sky-600 dark:text-sky-400" />
            <span>₹1,00,000 Virtual Capital • 100% Risk-Free Simulation</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
            Master stock trading before you <br className="hidden sm:inline" />
            <span className="text-sky-600 dark:text-sky-400">risk your real money.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Stop losing hard-earned savings to market panic, FOMO, and lack of risk management. 
            Experience real market mechanics, practice order execution, and get guided by an objective AI coach.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <button
              onClick={currentUser ? onStartTrading : onOpenAuth}
              className="px-7 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm tracking-wide shadow-md shadow-sky-600/20 flex items-center gap-2 transition hover:-translate-y-0.5"
            >
              <Play size={16} className="fill-current" />
              <span>Launch Paper Trading Desk</span>
            </button>
            <button
              onClick={onExploreCurriculum}
              className="px-6 py-3.5 rounded-xl bg-white dark:bg-[#0f141e] hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-sm transition flex items-center gap-2 shadow-sm"
            >
              <BookOpen size={16} className="text-sky-600 dark:text-sky-400" />
              <span>Explore 6-Module Curriculum</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 pt-3">
            <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-500" /> No credit card required</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-500" /> Deterministic matching math</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-500" /> Objective AI feedback</span>
          </div>
        </div>

        {/* 4. Live Interactive Mini-Sandbox Card (Robinhood / Groww Style) */}
        <div id="how-it-works" className="max-w-4xl mx-auto bg-white dark:bg-[#0f141e] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-xl shadow-slate-200/40 dark:shadow-none space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-4">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Interactive Practice Preview</span>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Reliance Industries (NSE: RELIANCE)</h3>
            </div>

            {/* Regime buttons */}
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl text-xs font-semibold">
              <span className="text-[10px] text-slate-500 px-1.5">Scenario:</span>
              <button
                onClick={() => setSimRegime('NORMAL')}
                className={`px-2.5 py-1 rounded-lg transition ${simRegime === 'NORMAL' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'}`}
              >
                Normal
              </button>
              <button
                onClick={() => setSimRegime('RALLY')}
                className={`px-2.5 py-1 rounded-lg transition ${simRegime === 'RALLY' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500'}`}
              >
                Bull Rally
              </button>
              <button
                onClick={() => setSimRegime('DIP')}
                className={`px-2.5 py-1 rounded-lg transition ${simRegime === 'DIP' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-500'}`}
              >
                Flash Dip
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Left: Position & live quote */}
            <div className="md:col-span-7 space-y-4">
              <div className="flex items-baseline justify-between">
                <div>
                  <div className="text-xs text-slate-500">Current Market Price</div>
                  <div className="text-2xl font-extrabold font-mono text-slate-900 dark:text-slate-100">
                    ₹{simPrice.toFixed(2)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500">Unrealized P&L ({shares} Shares)</div>
                  <div className={`text-base font-extrabold font-mono ${pnl >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {pnl >= 0 ? '+' : ''}₹{pnl.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Mini sparkline visualization */}
              <div className="h-24 bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3 flex items-end gap-1.5">
                {[35, 42, 38, 55, 62, 58, 68, 75, 70, 82, 88, 80, 95].map((h, i) => (
                  <div 
                    key={i} 
                    className={`flex-1 rounded-t transition-all duration-300 ${pnl >= 0 ? 'bg-emerald-500/80' : 'bg-rose-500/80'}`}
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>

              {/* Stop loss toggle pill */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <ShieldCheck size={16} className={hasStopLoss ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500"} />
                  <span>Stop-Loss Protection (5% Cap)</span>
                </span>
                <button
                  onClick={() => setHasStopLoss(!hasStopLoss)}
                  className={`px-3 py-1 rounded-lg font-bold text-[11px] transition ${
                    hasStopLoss 
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800' 
                      : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                  }`}
                >
                  {hasStopLoss ? 'ACTIVE (₹2,698)' : 'OFF (RISKY)'}
                </button>
              </div>
            </div>

            {/* Right: AI Coach feedback box */}
            <div className="md:col-span-5 bg-sky-50/70 dark:bg-sky-950/30 border border-sky-100 dark:border-sky-900/50 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-sky-800 dark:text-sky-300">
                <BrainCircuit size={16} className="text-sky-600 dark:text-sky-400" />
                <span>TradeCraft AI Coach</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {hasStopLoss 
                  ? "✓ Great risk discipline. Your Stop-Loss at ₹2,698 protects against black-swan gaps, capping maximum loss to -₹630."
                  : "⚠ Alert: Operating without a stop-loss exposes your entire position to volatility drawdowns. Pre-defining risk is what separates disciplined traders from gamblers."}
              </p>
              <button
                onClick={currentUser ? onStartTrading : onOpenAuth}
                className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                <span>Try In Full Trading Desk</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. The Beginner Dilemma Cards */}
      <section className="py-16 bg-white dark:bg-[#0f141e] border-t border-slate-200/80 dark:border-slate-800/80 px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wider">The Reality Check</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Why most beginners lose money in the market
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                <AlertTriangle size={20} />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">FOMO & Buying Market Tops</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Chasing parabolic rallies when social media excitement is highest, buying right as institutional players begin distributing.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <RotateCcw size={20} />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Revenge Trading After Losses</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Immediately taking 3x larger positions to quickly recover lost capital, which rapidly spirals into account wipeouts.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <Target size={20} />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Zero Position Sizing Rules</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Putting 50%+ of capital into a single stock without stop-losses. A 10% dip turns into an emotional nightmare.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Feature Pillars */}
      <section id="features" className="py-16 px-6 max-w-6xl mx-auto w-full space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wider">Platform Capabilities</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Built like a real brokerage. Tuned for education.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <BarChart3 size={20} />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">TradingView Charting</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Official TradingView lightweight candlesticks, custom volume bars, crosshair tracking, and live price level overlays.
            </p>
          </div>

          <div id="curriculum" className="p-6 rounded-2xl bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <BookOpen size={20} />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">6-Module Academy</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Progressive lessons on order books, candlestick wicks, risk-to-reward ratios, and emotional discipline with scenario quizzes.
            </p>
          </div>

          <div id="regimes" className="p-6 rounded-2xl bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <Compass size={20} />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Stress-Test Regimes</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Don't wait months for a market crash or bull run. Trigger Bull Rallies, Bear Crashes, and Sideways Chops on demand.
            </p>
          </div>
        </div>
      </section>

      {/* 7. Clean Consumer Footer */}
      <footer className="mt-auto border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0f141e] py-8 px-6 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
            <Zap size={14} className="text-sky-600 fill-current" />
            <span>TradeCraft Financial Learning Platform</span>
          </div>
          <p className="text-slate-400">
            Educational paper trading simulator only. Not a SEBI registered broker or investment advisory.
          </p>
        </div>
      </footer>
    </div>
  );
};
