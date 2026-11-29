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
  Users, 
  Compass, 
  Play, 
  RotateCcw,
  Target,
  AlertTriangle,
  ChevronRight,
  UserCheck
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
  // Mini interactive demo state directly inside hero!
  const [demoPrice, setDemoPrice] = useState<number>(2840.50);
  const [demoShares, setDemoShares] = useState<number>(10);
  const [hasStopLoss, setHasStopLoss] = useState<boolean>(true);
  const [activeRegime, setActiveRegime] = useState<'BULL' | 'BEAR' | 'CRASH'>('BULL');
  const [demoPnl, setDemoPnl] = useState<number>(+350);
  const [miniCandles, setMiniCandles] = useState<number[]>([
    45, 60, 52, 70, 85, 78, 92, 110, 105, 128, 140
  ]);
  const [interactiveAdvice, setInteractiveAdvice] = useState<string>(
    "Stop-Loss at ₹2,698 protects you against sudden gaps. Excellent risk discipline!"
  );

  // Auto-tick demo price gently
  useEffect(() => {
    const interval = setInterval(() => {
      let delta = 0;
      if (activeRegime === 'BULL') delta = (Math.random() * 8) - 2;
      else if (activeRegime === 'BEAR') delta = (Math.random() * 4) - 6;
      else delta = (Math.random() * 5) - 15;

      setDemoPrice(prev => {
        const next = Math.max(100, Math.round((prev + delta) * 10) / 10);
        const pnl = Math.round((next - 2800) * demoShares);
        setDemoPnl(pnl);
        return next;
      });

      setMiniCandles(prev => {
        const last = prev[prev.length - 1];
        let nextHeight = activeRegime === 'BULL' ? last + (Math.random() * 12 - 4) : last - (Math.random() * 14 - 3);
        nextHeight = Math.max(20, Math.min(160, Math.round(nextHeight)));
        return [...prev.slice(1), nextHeight];
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [activeRegime, demoShares]);

  // Handle Stop loss toggle feedback
  const handleToggleStopLoss = () => {
    const nextVal = !hasStopLoss;
    setHasStopLoss(nextVal);
    if (!nextVal) {
      setInteractiveAdvice(
        "Warning: Operating without a stop-loss exposes 100% of your position to black-swan liquidation."
      );
    } else {
      setInteractiveAdvice(
        "Stop-Loss active! Downside capped at -5%. You are practicing professional capital preservation."
      );
    }
  };

  const tickerItems = [
    { sym: 'RELIANCE', price: '₹2,840.50', chg: '+1.2%', up: true },
    { sym: 'TCS', price: '₹4,120.00', chg: '-0.7%', up: false },
    { sym: 'HDFCBANK', price: '₹1,680.25', chg: '+0.9%', up: true },
    { sym: 'INFY', price: '₹1,855.00', chg: '+1.4%', up: true },
    { sym: 'TATAMOTORS', price: '₹940.80', chg: '-2.5%', up: false },
    { sym: 'ZOMATO', price: '₹245.50', chg: '+3.9%', up: true },
    { sym: 'NIFTY 50', price: '24,350.10', chg: '+0.8%', up: true }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* 1. Header / Navbar with Glassmorphism */}
      <header className="sticky top-0 z-50 bg-slate-950/85 backdrop-blur-xl border-b border-slate-800/80 px-6 py-3.5 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={onStartTrading}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-emerald-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform duration-300">
              <Zap size={20} className="fill-current group-hover:rotate-12 transition-transform duration-300" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-white group-hover:text-indigo-300 transition-colors">TradeCraft</span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Interactive Sim
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
            <a href="#demo" className="hover:text-indigo-400 transition-colors">Try Mini-Sim</a>
            <a href="#features" className="hover:text-indigo-400 transition-colors">Features</a>
            <a href="#curriculum" className="hover:text-indigo-400 transition-colors">Curriculum</a>
            <a href="#ai-tutor" className="hover:text-indigo-400 transition-colors">AI Tutor</a>
          </nav>

          <div className="flex items-center gap-3">
            {currentUser ? (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-xs font-bold text-indigo-300">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <button
                  onClick={onStartTrading}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <span>Go to Desk</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-900 text-xs sm:text-sm font-semibold transition"
              >
                Sign In
              </button>
            )}

            <button
              onClick={currentUser ? onStartTrading : onOpenAuth}
              className="relative group px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs sm:text-sm tracking-wide transition shadow-lg shadow-indigo-600/30 flex items-center gap-1.5 overflow-hidden"
            >
              <span className="relative z-10 flex items-center gap-1.5">
                <span>{currentUser ? 'Trading Desk' : 'Get Started Free'}</span>
                <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. Live Scrolling Market Ticker Banner */}
      <div className="w-full bg-slate-900/60 border-b border-slate-800/80 py-2 overflow-hidden flex items-center text-xs">
        <div className="animate-ticker flex items-center gap-8">
          {[...tickerItems, ...tickerItems].map((item, idx) => (
            <div key={idx} className="flex items-center gap-2 font-mono whitespace-nowrap">
              <span className="font-bold text-slate-300">{item.sym}</span>
              <span className="text-slate-200">{item.price}</span>
              <span className={`text-[11px] font-semibold flex items-center ${item.up ? 'text-emerald-400' : 'text-rose-400'}`}>
                {item.up ? '▲' : '▼'} {item.chg}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Hero Section with Glow Orbs */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 px-6">
        {/* Animated Glow Orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[350px] bg-indigo-600/20 blur-[130px] rounded-full pointer-events-none animate-pulse-glow" />
        <div className="absolute top-1/3 left-1/4 w-[450px] h-[300px] bg-emerald-500/15 blur-[140px] rounded-full pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs text-slate-300 font-medium shadow-inner backdrop-blur hover:border-slate-700 transition">
            <Sparkles size={14} className="text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
            <span>₹1,00,000 Virtual Capital • Deterministic Order Matching</span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-white tracking-tight leading-[1.1]">
            Learn the Market. <br />
            <span className="bg-gradient-to-r from-indigo-400 via-sky-300 to-emerald-400 bg-clip-text text-transparent">
              Practice Without Risk.
            </span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Stop losing real capital to FOMO and panic selling. Master candlestick price action, simulate volatility regimes, and get coached by an objective AI tutor on every trade.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={onStartTrading}
              className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-sm tracking-wide shadow-xl shadow-indigo-600/30 flex items-center gap-2 transition hover:-translate-y-0.5 hover:shadow-indigo-500/50"
            >
              <Play size={16} className="fill-current" />
              <span>Start Virtual Trading Now</span>
            </button>
            <button
              onClick={onExploreCurriculum}
              className="px-6 py-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800 font-semibold text-sm transition flex items-center gap-2 hover:border-indigo-500/40"
            >
              <BookOpen size={16} className="text-indigo-400" />
              <span>Explore Curriculum (6 Modules)</span>
            </button>
          </div>
        </div>

        {/* 4. Live Interactive Mini-Simulator Demo Card */}
        <div id="demo" className="max-w-5xl mx-auto mt-14 relative z-10">
          <div className="p-2 sm:p-3 rounded-2xl bg-gradient-to-b from-indigo-900/20 via-slate-900/60 to-slate-950 border border-slate-700/60 shadow-2xl backdrop-blur-xl animate-float">
            <div className="bg-slate-950 rounded-xl p-5 sm:p-6 border border-slate-800 space-y-5">
              {/* Header Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-rose-500/80 cursor-pointer" title="Simulate Stop" />
                    <span className="w-3 h-3 rounded-full bg-amber-500/80 cursor-pointer" title="Simulate Pause" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500/80 cursor-pointer" title="Simulate Live" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-200">Interactive Preview Sandbox</span>
                    <span className="hidden sm:inline-block ml-2 text-[10px] text-slate-500 font-mono">(Click buttons below to test real-time feedback)</span>
                  </div>
                </div>

                {/* Regime Selector Controls */}
                <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800 text-xs">
                  <span className="text-slate-500 text-[10px] px-1 font-mono">Sim Regime:</span>
                  {(['BULL', 'BEAR', 'CRASH'] as const).map(reg => (
                    <button
                      key={reg}
                      onClick={() => setActiveRegime(reg)}
                      className={`px-2 py-1 rounded text-[11px] font-semibold transition ${
                        activeRegime === reg
                          ? reg === 'BULL' ? 'bg-emerald-600 text-white' : reg === 'BEAR' ? 'bg-amber-600 text-white' : 'bg-rose-600 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {reg === 'BULL' ? '🚀 Bull' : reg === 'BEAR' ? '📉 Bear' : '💥 Crash'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Chart & Interactive Controls Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                {/* Visual Candlestick simulation strip (7 cols) */}
                <div className="md:col-span-7 bg-slate-900/60 rounded-xl border border-slate-800/80 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">RELIANCE • CMP:</span>
                    <span className={`text-base font-bold transition-all duration-300 ${demoPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      ₹{demoPrice.toFixed(2)}
                    </span>
                  </div>

                  {/* Animated Bars */}
                  <div className="h-36 flex items-end justify-between gap-2 px-3 pb-2 border-b border-slate-800/60">
                    {miniCandles.map((h, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div 
                          className={`w-full rounded-t transition-all duration-500 ${
                            i === miniCandles.length - 1
                              ? (demoPnl >= 0 ? 'bg-emerald-400 shadow-lg shadow-emerald-500/30' : 'bg-rose-500 shadow-lg shadow-rose-500/30')
                              : (i % 2 === 0 ? 'bg-emerald-500/70' : 'bg-rose-500/70')
                          }`}
                          style={{ height: `${h}px` }}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between text-[11px] font-mono text-slate-400">
                    <span>Unrealized P&L ({demoShares} shares):</span>
                    <span className={`font-bold ${demoPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {demoPnl >= 0 ? '+' : ''}₹{demoPnl.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Interactive Controls & AI Feedback (5 cols) */}
                <div className="md:col-span-5 space-y-3">
                  {/* Stop loss toggle pill */}
                  <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                        <ShieldCheck size={14} className={hasStopLoss ? "text-emerald-400" : "text-rose-400"} />
                        <span>Stop-Loss Protection</span>
                      </span>
                      <button
                        onClick={handleToggleStopLoss}
                        className={`px-2.5 py-1 rounded text-[10px] font-bold transition ${
                          hasStopLoss 
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        }`}
                      >
                        {hasStopLoss ? 'ENABLED (₹2,698)' : 'DISABLED (RISKY)'}
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-slate-400">Position Size:</span>
                      <div className="flex items-center gap-1">
                        {[10, 25, 50].map(s => (
                          <button
                            key={s}
                            onClick={() => setDemoShares(s)}
                            className={`px-2 py-0.5 rounded text-[10px] font-mono transition ${
                              demoShares === s ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {s}sh
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* AI Coach Feedback Box */}
                  <div className="p-3.5 bg-indigo-950/30 border border-indigo-500/30 rounded-xl space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300">
                      <BrainCircuit size={14} className="text-indigo-400" />
                      <span>Live AI Tutor Feedback</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                      "{interactiveAdvice}"
                    </p>
                  </div>

                  <button
                    onClick={onStartTrading}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-md"
                  >
                    <span>Open Full Trading Desk</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. The Problem & Why Beginners Fail */}
      <section className="py-20 border-t border-slate-900 bg-slate-950/50 px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-400">The Problem</span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              Why 90% of Beginners Lose Capital in Their First Year
            </h2>
            <p className="text-sm text-slate-400">
              The market is an emotional arena. Without a controlled practice environment, costly mistakes turn into catastrophic financial losses.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-3 hover:border-slate-700 transition hover:-translate-y-1">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <AlertTriangle size={20} />
              </div>
              <h3 className="font-bold text-slate-100 text-base">FOMO & Buying at Market Tops</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Chasing parabolic rallies when social media excitement peaks, buying right as institutional traders prepare to exit.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-3 hover:border-slate-700 transition hover:-translate-y-1">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <RotateCcw size={20} />
              </div>
              <h3 className="font-bold text-slate-100 text-base">Revenge Trading & Emotion</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Immediately taking 3x larger positions after a loss to "win back" capital, which quickly compounds into account wipeouts.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-3 hover:border-slate-700 transition hover:-translate-y-1">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Target size={20} />
              </div>
              <h3 className="font-bold text-slate-100 text-base">Zero Position Sizing & Discipline</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Putting 50%+ of total funds into one stock without stop-losses, turning small 5% dips into unrecoverable 50% drawdown.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Core Features Deep Dive */}
      <section id="features" className="py-20 border-t border-slate-900 px-6">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Platform Features</span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              Everything You Need to Master the Craft
            </h2>
            <p className="text-sm text-slate-400">
              Built with institutional-grade mechanics, intuitive charting, and educational AI feedback loops.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Feature 1 */}
            <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/40 border border-slate-800 space-y-4 hover:border-indigo-500/40 transition">
              <div className="w-12 h-12 rounded-xl bg-indigo-600/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <BarChart3 size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-100">Realistic Virtual Trading Desk</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Execute Market and Limit orders, configure Stop-Loss and Take-Profit risk brackets, track your portfolio equity in real-time, and monitor simulated exchange charges and STT fees.
              </p>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  <span>Real-time Mark-to-Market P&L</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  <span>Realistic slippage & transaction friction</span>
                </li>
              </ul>
            </div>

            {/* Feature 2: AI Tutor */}
            <div id="ai-tutor" className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/40 border border-slate-800 space-y-4 hover:border-emerald-500/40 transition">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <BrainCircuit size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-100">AI Tutor (Signature Feature)</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Deterministic mathematical facts are calculated under the hood; the AI Tutor translates them into clear, objective, non-judgmental explanations. It doesn't label every losing trade as bad — it rewards process over outcome.
              </p>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  <span>Flags unhedged entries & concentration risk</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  <span>Intervenes on revenge trading patterns</span>
                </li>
              </ul>
            </div>

            {/* Feature 3: Curriculum */}
            <div id="curriculum" className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/40 border border-slate-800 space-y-4 hover:border-amber-500/40 transition">
              <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <BookOpen size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-100">Structured 6-Module Curriculum</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Step-by-step progressive financial lessons covering market mechanics, candlestick anatomy, the mathematics of the 1% risk rule, trader psychology, and market regimes, with interactive scenario quizzes.
              </p>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  <span>Interactive quizzes with immediate feedback</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  <span>Tracked module completion badges</span>
                </li>
              </ul>
            </div>

            {/* Feature 4: Scenarios */}
            <div id="scenarios" className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/40 border border-slate-800 space-y-4 hover:border-sky-500/40 transition">
              <div className="w-12 h-12 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
                <Compass size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-100">Market Regime Simulator & Replay</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Don't wait months for a market crash or bull run. Trigger Bull Rallies, Bear Markets, Macro Flash Crashes, High-Volatility Whipsaws, and Sideways Chops on demand.
              </p>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  <span>Step forward candle-by-candle (Step 1D)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  <span>Fast-forward (+5D) with trend drift</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Call to Action Banner */}
      <section className="py-20 border-t border-slate-900 px-6">
        <div className="max-w-4xl mx-auto rounded-3xl bg-gradient-to-r from-indigo-900/40 via-slate-900 to-emerald-950/40 border border-slate-800 p-8 sm:p-12 text-center space-y-6 shadow-2xl relative overflow-hidden">
          <div className="space-y-3 relative z-10">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Ready to Practice Trading Risk-Free?
            </h2>
            <p className="text-slate-400 text-sm max-w-xl mx-auto">
              Get ₹1,00,000 in virtual capital right now. Test strategies, learn from mistakes, and build the discipline needed to master real markets.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 relative z-10">
            <button
              onClick={onStartTrading}
              className="px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm tracking-wide shadow-xl shadow-indigo-600/30 flex items-center gap-2 transition hover:-translate-y-0.5"
            >
              <span>Launch Simulator Desk</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* 8. Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-8 px-6 text-center text-xs text-slate-500 space-y-2">
        <div className="flex items-center justify-center gap-2 font-bold text-slate-400">
          <Zap size={14} className="text-indigo-400 fill-current" />
          <span>TradeCraft Financial Learning Platform</span>
        </div>
        <p>
          Educational simulation platform only. Not a real-money brokerage or financial investment advisory.
        </p>
      </footer>
    </div>
  );
};
