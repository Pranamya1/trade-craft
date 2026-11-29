import React from 'react';
import { 
  TrendingUp, 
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
  Lock
} from 'lucide-react';

interface LandingPageProps {
  onStartTrading: () => void;
  onExploreCurriculum: () => void;
  onExploreScenarios: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartTrading,
  onExploreCurriculum,
  onExploreScenarios
}) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* 1. Header / Navbar */}
      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-emerald-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
              <Zap size={20} className="fill-current" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-white">TradeCraft</span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Sim & Learn
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
            <a href="#features" className="hover:text-slate-100 transition">Core Features</a>
            <a href="#curriculum" className="hover:text-slate-100 transition">Curriculum</a>
            <a href="#ai-tutor" className="hover:text-slate-100 transition">AI Tutor</a>
            <a href="#scenarios" className="hover:text-slate-100 transition">Market Regimes</a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={onStartTrading}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs sm:text-sm tracking-wide transition shadow-lg shadow-indigo-600/20 flex items-center gap-1.5"
            >
              <span>Launch Simulator</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 md:pt-24 md:pb-32 px-6">
        {/* Ambient background glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-indigo-600/15 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[300px] bg-emerald-500/10 blur-[130px] rounded-full pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-300 font-medium">
            <Sparkles size={13} className="text-amber-400" />
            <span>Virtual Capital: ₹1,00,000 • 100% Risk-Free Simulation</span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-white tracking-tight leading-[1.1]">
            Learn the Market. <br />
            <span className="bg-gradient-to-r from-indigo-400 via-sky-300 to-emerald-400 bg-clip-text text-transparent">
              Practice Without Risk.
            </span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Stop losing real capital to emotional trades, FOMO, and lack of risk management. 
            Experience realistic market regimes, master candlestick price action, and get guided by an objective AI coach on every execution.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={onStartTrading}
              className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-sm tracking-wide shadow-xl shadow-indigo-600/30 flex items-center gap-2 transition hover:-translate-y-0.5"
            >
              <Play size={16} className="fill-current" />
              <span>Start Virtual Trading Now</span>
            </button>
            <button
              onClick={onExploreCurriculum}
              className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 font-semibold text-sm transition flex items-center gap-2"
            >
              <BookOpen size={16} className="text-indigo-400" />
              <span>Explore Curriculum</span>
            </button>
          </div>

          {/* Social Proof / Reassurance Pill */}
          <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-emerald-400" />
              <span>No Real Money Needed</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-emerald-400" />
              <span>Deterministic Order Matching</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-emerald-400" />
              <span>Objective AI Coaching</span>
            </div>
          </div>
        </div>

        {/* Hero Interactive Preview Card */}
        <div className="max-w-5xl mx-auto mt-14 relative z-10">
          <div className="p-2 sm:p-3 rounded-2xl bg-gradient-to-b from-slate-800/80 to-slate-900/40 border border-slate-700/60 shadow-2xl backdrop-blur-xl">
            <div className="bg-slate-950 rounded-xl p-4 sm:p-6 border border-slate-800/80 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                    <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="text-xs font-mono text-slate-400 font-medium">RELIANCE • 1D Candlestick Simulation</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold font-mono text-emerald-400">₹2,840.50 (+0.55%)</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-semibold">BULL REGIME</span>
                </div>
              </div>

              {/* Simplified Visual preview strip */}
              <div className="h-44 bg-slate-900/60 rounded-lg border border-slate-800/80 flex items-center justify-center p-4 relative overflow-hidden">
                <div className="absolute inset-0 flex items-end justify-between px-6 pb-4 opacity-50">
                  {[40, 55, 35, 60, 75, 50, 70, 85, 95, 80, 110, 125, 105, 135].map((h, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <div 
                        className={`w-3 rounded-sm ${i % 3 === 0 ? 'bg-rose-500' : 'bg-emerald-400'}`}
                        style={{ height: `${h}px` }}
                      />
                    </div>
                  ))}
                </div>
                <div className="relative z-10 text-center bg-slate-950/85 border border-slate-800 px-5 py-3 rounded-xl shadow-xl backdrop-blur">
                  <div className="text-xs font-semibold text-slate-300 flex items-center justify-center gap-1.5 mb-1">
                    <BrainCircuit size={16} className="text-indigo-400" />
                    <span>AI Tutor Active in Background</span>
                  </div>
                  <p className="text-[11px] text-slate-400 max-w-sm">
                    Monitors position sizing, detects unhedged entries, and analyzes psychological pitfalls like revenge trading.
                  </p>
                </div>
              </div>

              {/* Bottom Quick Metric Previews */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Starting Portfolio</div>
                  <div className="text-sm font-bold font-mono text-slate-100">₹1,00,000.00</div>
                </div>
                <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Risk Bracket</div>
                  <div className="text-sm font-bold font-mono text-emerald-400">Stop-Loss & Take-Profit</div>
                </div>
                <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Market Engine</div>
                  <div className="text-sm font-bold font-mono text-indigo-300">Deterministic Math</div>
                </div>
                <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Time Travel</div>
                  <div className="text-sm font-bold font-mono text-amber-400">Step 1D / Fast 5D</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. The Problem & Why Beginners Fail */}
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
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <AlertTriangle size={20} />
              </div>
              <h3 className="font-bold text-slate-100 text-base">FOMO & Buying at Market Tops</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Chasing parabolic rallies when social media excitement peaks, buying right as institutional traders prepare to exit.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <RotateCcw size={20} />
              </div>
              <h3 className="font-bold text-slate-100 text-base">Revenge Trading & Emotion</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Immediately taking 3x larger positions after a loss to "win back" capital, which quickly compounds into account wipeouts.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-3">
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

      {/* 4. Core Features Deep Dive */}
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
            <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/40 border border-slate-800 space-y-4">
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
            <div id="ai-tutor" className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/40 border border-slate-800 space-y-4">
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
            <div id="curriculum" className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/40 border border-slate-800 space-y-4">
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
            <div id="scenarios" className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/40 border border-slate-800 space-y-4">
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

      {/* 5. Call to Action Banner */}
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

      {/* 6. Footer */}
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
