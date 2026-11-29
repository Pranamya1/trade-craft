import React, { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import {
  BookOpen,
  Activity,
  Compass,
  Bot,
  Sparkles,
  Zap,
  BarChart2,
  Sun,
  Moon,
  Search,
  CheckCircle2,
  Play,
  RotateCcw,
  X,
  Star,
  Clock
} from 'lucide-react';

import { StockQuote, Portfolio, MarketRegime, TutorAdvice, OrderSide, OrderType, UserProfile } from './types/market';
import { INITIAL_STOCKS } from './data/initialStocks';
import { MARKET_SCENARIOS } from './data/scenarios';
import { TradingEngine } from './engine/TradingEngine';
import { MarketSimulationEngine } from './engine/MarketSimulationEngine';
import { AITutorEngine } from './engine/AITutorEngine';
import { StorageService, STORAGE_KEYS, DEFAULT_PORTFOLIO, safeReadJSON, safeWriteJSON } from './utils/storage';

import { SimulationControls } from './components/SimulationControls';
import { OrderTicket } from './components/OrderTicket';
import { TutorDrawer } from './components/TutorDrawer';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { OnboardingModal } from './components/OnboardingModal';
import { ErrorBoundary } from './components/ErrorBoundary';

const CandlestickChart = lazy(() =>
  import('./components/CandlestickChart').then(m => ({ default: m.CandlestickChart }))
);
const LearningModule = lazy(() =>
  import('./components/LearningModule').then(m => ({ default: m.LearningModule }))
);
const AnalyticsDashboard = lazy(() =>
  import('./components/AnalyticsDashboard').then(m => ({ default: m.AnalyticsDashboard }))
);

// ─── Toast Notification System ───────────────────────────────────────────────
interface ToastMsg {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

function Toast({ toasts, onDismiss }: { toasts: ToastMsg[]; onDismiss: (id: number) => void }) {
  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold text-white pointer-events-auto
            transition-all duration-300 animate-slideUp
            ${t.type === 'success' ? 'bg-emerald-600' : t.type === 'error' ? 'bg-rose-600' : 'bg-sky-600'}`}
        >
          <span className="flex-1">{t.message}</span>
          <button onClick={() => onDismiss(t.id)} className="opacity-70 hover:opacity-100">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

function useFreshRef<T>(value: T) {
  const ref = useRef(value);
  ref.current = value;
  return ref;
}

function MiniSparkline({ candles, isPositive }: { candles: { close: number }[]; isPositive: boolean }) {
  const recent = candles.slice(-15);
  if (recent.length < 2) return null;
  const prices = recent.map(c => c.close);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const w = 44;
  const h = 18;
  const points = prices
    .map((p, i) => {
      const x = (i / (prices.length - 1)) * w;
      const y = h - ((p - min) / range) * (h - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible flex-shrink-0">
      <polyline
        fill="none"
        stroke={isPositive ? '#10b981' : '#f43f5e'}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export default function App() {
  // ── Theme ──────────────────────────────────────────────────────────────────
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('tradecraft_theme') as 'light' | 'dark') || 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('tradecraft_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  // ── Navigation ─────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<'HOME' | 'TRADE' | 'LEARN' | 'SCENARIOS' | 'ANALYTICS'>('HOME');

  // ── Auth ───────────────────────────────────────────────────────────────────
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => StorageService.loadUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  // ── Market State ───────────────────────────────────────────────────────────
  const [stocks, setStocks] = useState<StockQuote[]>(INITIAL_STOCKS);
  const [selectedStockSymbol, setSelectedStockSymbol] = useState<string>('RELIANCE');
  const [watchlistSearch, setWatchlistSearch] = useState('');
  const [pinnedSymbols, setPinnedSymbols] = useState<string[]>(() => StorageService.loadPinnedStocks());
  const [regime, setRegime] = useState<MarketRegime>('BULL');
  const [isPlaying, setIsPlaying] = useState(false);
  const [simulationSpeedMs, setSimulationSpeedMs] = useState(1200);
  const [candleCount, setCandleCount] = useState(0); // counts ticks for display
  const [showGuideBanner, setShowGuideBanner] = useState<boolean>(() => !safeReadJSON<boolean>(STORAGE_KEYS.GUIDE_DISMISSED, false));

  // ── Portfolio ──────────────────────────────────────────────────────────────
  const [portfolio, setPortfolio] = useState<Portfolio>(() => StorageService.loadPortfolio());

  // ── Learning ───────────────────────────────────────────────────────────────
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() => StorageService.loadCompletedLessons());

  // ── AI Tutor ───────────────────────────────────────────────────────────────
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const [activeAdvice, setActiveAdvice] = useState<TutorAdvice | null>(null);
  const [adviceHistory, setAdviceHistory] = useState<TutorAdvice[]>([]);

  // ── Toast ──────────────────────────────────────────────────────────────────
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const toastIdRef = useRef(0);

  const showToast = useCallback((message: string, type: ToastMsg['type'] = 'info') => {
    const id = ++toastIdRef.current;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // ── Derived ────────────────────────────────────────────────────────────────
  const activeStock = stocks.find(s => s.symbol === selectedStockSymbol) || stocks[0];
  const activeHolding = portfolio.positions[selectedStockSymbol]?.quantity || 0;
  const activePosition = portfolio.positions[selectedStockSymbol];
  const currentEquity = TradingEngine.getPortfolioEquity(portfolio);
  const filteredStocks = stocks
    .filter(s =>
      s.symbol.toLowerCase().includes(watchlistSearch.toLowerCase()) ||
      s.name.toLowerCase().includes(watchlistSearch.toLowerCase())
    )
    .sort((a, b) => {
      const aPin = pinnedSymbols.includes(a.symbol) ? 1 : 0;
      const bPin = pinnedSymbols.includes(b.symbol) ? 1 : 0;
      return bPin - aPin;
    });

  const togglePinSymbol = (symbol: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPinnedSymbols(prev => {
      const next = prev.includes(symbol) ? prev.filter(s => s !== symbol) : [...prev, symbol];
      StorageService.savePinnedStocks(next);
      return next;
    });
  };

  // ── Persist ────────────────────────────────────────────────────────────────
  useEffect(() => { StorageService.savePortfolio(portfolio); }, [portfolio]);
  useEffect(() => { StorageService.saveCompletedLessons(completedLessonIds); }, [completedLessonIds]);
  useEffect(() => { StorageService.saveUser(currentUser); }, [currentUser]);

  // ── Simulation loop — uses refs to avoid stale closures ───────────────────
  const regimeRef = useFreshRef(regime);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const alertedTimeKeysRef = useRef<Set<string>>(new Set());

  const processMarketStep = useCallback((steps: number) => {
    setStocks(prevStocks => {
      let current = prevStocks;
      for (let i = 0; i < steps; i++) {
        current = MarketSimulationEngine.stepAllStocks(current, regimeRef.current);
      }
      const stockMap = Object.fromEntries(current.map(s => [s.symbol, s]));

      setPortfolio(prevPortfolio => {
        let nextPortfolio = TradingEngine.markToMarket(prevPortfolio, stockMap);

        // 0. Process pending LIMIT orders if market price reached limit
        const limitResult = TradingEngine.processPendingOrders(nextPortfolio, stockMap);
        nextPortfolio = limitResult.updatedPortfolio;
        if (limitResult.filledTrades.length > 0) {
          limitResult.filledTrades.forEach(t => {
            setTimeout(() => {
              showToast(
                `⚡ Limit ${t.side} filled: ${t.quantity} ${t.symbol} @ ₹${t.price.toFixed(2)}`,
                'success'
              );
            }, 0);
          });
        }

        // 1. Auto-trigger Stop-Loss or Take-Profit brackets as time advances
        for (const pos of Object.values(nextPortfolio.positions)) {
          const quote = stockMap[pos.symbol];
          if (!quote) continue;

          if (pos.stopLoss && quote.currentPrice <= pos.stopLoss) {
            const { updatedPortfolio, trade } = TradingEngine.executeSell(nextPortfolio, {
              symbol: pos.symbol,
              quantity: pos.quantity,
              price: pos.stopLoss,
              orderType: 'MARKET'
            });
            nextPortfolio = updatedPortfolio;
            alertedTimeKeysRef.current.delete(`NO_SL_DROP_${pos.symbol}`);
            alertedTimeKeysRef.current.delete(`CONC_DROP_${pos.symbol}`);
            const slAdvice: TutorAdvice = {
              id: 'ADVICE-' + Date.now() + '-SL',
              title: `Stop-Loss Triggered on ${pos.symbol}`,
              category: 'RISK_MANAGEMENT',
              severity: 'info',
              timestamp: Date.now(),
              message: `As time fast-forwarded, ${pos.symbol} hit your Stop-Loss at ₹${pos.stopLoss.toFixed(2)} (realized P&L: ${(trade.realizedPnL ?? 0) >= 0 ? '+' : ''}₹${(trade.realizedPnL ?? 0).toFixed(2)}). Your bracket order automatically protected your capital from a deeper slide.`,
              triggerContext: `Auto-exited ${pos.quantity} ${pos.symbol} @ SL ₹${pos.stopLoss.toFixed(2)}`
            };
            setTimeout(() => {
              showToast(`🛡️ Stop-Loss triggered on ${pos.symbol} @ ₹${pos.stopLoss?.toFixed(2)}`, 'info');
              setActiveAdvice(slAdvice);
              setAdviceHistory(prev => [slAdvice, ...prev.slice(0, 29)]);
              setIsTutorOpen(true);
            }, 0);
          } else if (pos.takeProfit && quote.currentPrice >= pos.takeProfit) {
            const { updatedPortfolio, trade } = TradingEngine.executeSell(nextPortfolio, {
              symbol: pos.symbol,
              quantity: pos.quantity,
              price: pos.takeProfit,
              orderType: 'MARKET'
            });
            nextPortfolio = updatedPortfolio;
            alertedTimeKeysRef.current.delete(`NO_SL_DROP_${pos.symbol}`);
            alertedTimeKeysRef.current.delete(`CONC_DROP_${pos.symbol}`);
            const tpAdvice: TutorAdvice = {
              id: 'ADVICE-' + Date.now() + '-TP',
              title: `Take-Profit Target Hit on ${pos.symbol}!`,
              category: 'EXECUTION',
              severity: 'success',
              timestamp: Date.now(),
              message: `Fast-forwarding reached your Take-Profit target of ₹${pos.takeProfit.toFixed(2)} on ${pos.symbol}, locking in +₹${(trade.realizedPnL ?? 0).toFixed(2)} automatically without emotional hesitation.`,
              triggerContext: `Auto-exited ${pos.quantity} ${pos.symbol} @ Target ₹${pos.takeProfit.toFixed(2)}`
            };
            setTimeout(() => {
              showToast(`🎯 Target hit on ${pos.symbol} (+₹${(trade.realizedPnL ?? 0).toFixed(2)})`, 'success');
              setActiveAdvice(tpAdvice);
              setAdviceHistory(prev => [tpAdvice, ...prev.slice(0, 29)]);
              setIsTutorOpen(true);
            }, 0);
          }
        }

        // 2. Analyze open positions for unprotected or over-concentrated mistakes during fast-forward
        const timeInsight = AITutorEngine.analyzeTimeProgression(
          nextPortfolio,
          stockMap,
          alertedTimeKeysRef.current
        );
        if (timeInsight) {
          alertedTimeKeysRef.current.add(timeInsight.alertKey);
          setTimeout(() => {
            setActiveAdvice(timeInsight.advice);
            setAdviceHistory(prev => [timeInsight.advice, ...prev.slice(0, 29)]);
            setIsTutorOpen(true);
          }, 0);
        }

        return nextPortfolio;
      });

      return current;
    });
    setCandleCount(c => c + steps);
  }, [showToast]);

  const stepSimulation = useCallback(() => processMarketStep(1), [processMarketStep]);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (isPlaying) {
      timerRef.current = setInterval(stepSimulation, simulationSpeedMs);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isPlaying, simulationSpeedMs, stepSimulation]);

  const handleStepSimulation = useCallback(() => processMarketStep(1), [processMarketStep]);

  const handleFastForward5x = useCallback(() => processMarketStep(5), [processMarketStep]);

  const handleResetMarket = useCallback(() => {
    setIsPlaying(false);
    setStocks(INITIAL_STOCKS);
    setCandleCount(0);
    alertedTimeKeysRef.current.clear();
    setPortfolio(DEFAULT_PORTFOLIO);
    showToast('Portfolio & market reset to defaults ₹1,00,000', 'info');
  }, [showToast]);

  // ── Order Execution ────────────────────────────────────────────────────────
  const handleExecuteOrder = useCallback((orderData: {
    symbol: string; side: OrderSide; type: OrderType;
    quantity: number; price: number; stopLoss?: number; takeProfit?: number;
  }) => {
    try {
      if (orderData.side === 'BUY') {
        const validation = TradingEngine.validateBuy(portfolio, orderData.symbol, orderData.quantity, orderData.price);
        if (!validation.valid) { showToast(validation.reason || 'Cannot place order', 'error'); return; }

        // If LIMIT order is below current LTP, queue it as PENDING
        if (orderData.type === 'LIMIT' && orderData.price < activeStock.currentPrice) {
          const { updatedPortfolio } = TradingEngine.placeLimitOrder(portfolio, {
            symbol: orderData.symbol,
            side: 'BUY',
            quantity: orderData.quantity,
            limitPrice: orderData.price,
            stopLoss: orderData.stopLoss,
            takeProfit: orderData.takeProfit,
          });
          setPortfolio(updatedPortfolio);
          showToast(`⏳ Limit BUY queued: ${orderData.quantity} ${orderData.symbol} @ ₹${orderData.price.toFixed(2)}`, 'info');
          return;
        }

        const { updatedPortfolio, trade } = TradingEngine.executeBuy(portfolio, {
          symbol: orderData.symbol, quantity: orderData.quantity, price: orderData.price,
          orderType: orderData.type, stopLoss: orderData.stopLoss, takeProfit: orderData.takeProfit
        });
        setPortfolio(updatedPortfolio);
        showToast(`✓ Bought ${orderData.quantity} ${orderData.symbol} @ ₹${orderData.price.toFixed(2)}`, 'success');

        const advice = AITutorEngine.analyzeTradeExecution(trade, updatedPortfolio, activeStock, orderData.stopLoss, orderData.takeProfit);
        if (advice) {
          setActiveAdvice(advice);
          setAdviceHistory(prev => [advice, ...prev.slice(0, 29)]);
          setTimeout(() => setIsTutorOpen(true), 400);
        }
      } else {
        const validation = TradingEngine.validateSell(portfolio, orderData.symbol, orderData.quantity);
        if (!validation.valid) { showToast(validation.reason || 'Cannot place order', 'error'); return; }

        // If LIMIT SELL is above current LTP, queue it as PENDING
        if (orderData.type === 'LIMIT' && orderData.price > activeStock.currentPrice) {
          const { updatedPortfolio } = TradingEngine.placeLimitOrder(portfolio, {
            symbol: orderData.symbol,
            side: 'SELL',
            quantity: orderData.quantity,
            limitPrice: orderData.price,
          });
          setPortfolio(updatedPortfolio);
          showToast(`⏳ Limit SELL queued: ${orderData.quantity} ${orderData.symbol} @ ₹${orderData.price.toFixed(2)}`, 'info');
          return;
        }

        const { updatedPortfolio, trade } = TradingEngine.executeSell(portfolio, {
          symbol: orderData.symbol, quantity: orderData.quantity, price: orderData.price, orderType: orderData.type
        });
        setPortfolio(updatedPortfolio);
        const pnl = trade.realizedPnL ?? 0;
        showToast(
          `✓ Sold ${orderData.quantity} ${orderData.symbol} — P&L: ${pnl >= 0 ? '+' : ''}₹${pnl.toFixed(2)}`,
          pnl >= 0 ? 'success' : 'error'
        );

        const exitAdvice = AITutorEngine.analyzeTradeExit(trade, updatedPortfolio);
        setActiveAdvice(exitAdvice);
        setAdviceHistory(prev => [exitAdvice, ...prev.slice(0, 29)]);
        setTimeout(() => setIsTutorOpen(true), 400);
      }
    } catch (err: any) {
      showToast(err.message || 'Execution error', 'error');
    }
  }, [portfolio, activeStock, showToast]);

  const handleCancelPendingOrder = useCallback((orderId: string) => {
    setPortfolio(prev => TradingEngine.cancelPendingOrder(prev, orderId));
    showToast('Pending limit order cancelled', 'info');
  }, [showToast]);

  // Square-off a position from Analytics tab
  const handleSquareOff = useCallback((symbol: string, quantity: number, price: number) => {
    const validation = TradingEngine.validateSell(portfolio, symbol, quantity);
    if (!validation.valid) { showToast(validation.reason || 'Cannot square off', 'error'); return; }
    const { updatedPortfolio, trade } = TradingEngine.executeSell(portfolio, { symbol, quantity, price, orderType: 'MARKET' });
    setPortfolio(updatedPortfolio);
    const pnl = trade.realizedPnL ?? 0;
    showToast(`✓ Squared off ${symbol} — P&L: ${pnl >= 0 ? '+' : ''}₹${pnl.toFixed(2)}`, pnl >= 0 ? 'success' : 'error');
    const exitAdvice = AITutorEngine.analyzeTradeExit(trade, updatedPortfolio);
    setActiveAdvice(exitAdvice);
    setAdviceHistory(prev => [exitAdvice, ...prev.slice(0, 29)]);
  }, [portfolio, showToast]);

  // ── Auth Handlers ──────────────────────────────────────────────────────────
  const handleAuthSuccess = useCallback((user: UserProfile, needsOnboarding: boolean) => {
    setCurrentUser(user);
    setIsAuthModalOpen(false);
    if (needsOnboarding || !user.hasCompletedOnboarding) setIsOnboardingOpen(true);
    else { setActiveTab('TRADE'); showToast(`Welcome back, ${user.name}! 👋`, 'success'); }
  }, [showToast]);

  const handleOnboardingComplete = useCallback((updatedUser: UserProfile) => {
    setCurrentUser(updatedUser);
    setIsOnboardingOpen(false);
    setActiveTab('TRADE');
    showToast(`Account ready! You have ₹1,00,000 to practice with 🚀`, 'success');
  }, [showToast]);

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
    setActiveTab('HOME');
    setIsPlaying(false);
    showToast('Logged out successfully', 'info');
  }, [showToast]);

  // ── Learning ───────────────────────────────────────────────────────────────
  const handleCompleteLesson = useCallback((lessonId: string) => {
    setCompletedLessonIds(prev => {
      if (prev.includes(lessonId)) return prev;
      showToast('🎉 Lesson completed! Great work.', 'success');
      return [...prev, lessonId];
    });
  }, [showToast]);

  // ── Scenarios ──────────────────────────────────────────────────────────────
  const handleSelectScenario = useCallback((scenario: typeof MARKET_SCENARIOS[0]) => {
    setSelectedStockSymbol(scenario.targetSymbol);
    setRegime(scenario.regime);
    setActiveTab('TRADE');
    setIsPlaying(true);
    showToast(`📊 Scenario launched: ${scenario.title}`, 'info');
  }, [showToast]);

  // ─────────────────────────────────────────────────────────────────────────
  // SCREEN 1: LANDING PAGE
  // ─────────────────────────────────────────────────────────────────────────
  if (activeTab === 'HOME') {
    return (
      <>
        <LandingPage
          onStartTrading={() => { if (!currentUser) setIsAuthModalOpen(true); else setActiveTab('TRADE'); }}
          onExploreCurriculum={() => { if (!currentUser) setIsAuthModalOpen(true); else setActiveTab('LEARN'); }}
          onExploreScenarios={() => { if (!currentUser) setIsAuthModalOpen(true); else setActiveTab('SCENARIOS'); }}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          currentUser={currentUser}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
        <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} onSuccess={handleAuthSuccess} />
        {currentUser && (
          <OnboardingModal isOpen={isOnboardingOpen} user={currentUser} onComplete={handleOnboardingComplete} />
        )}
        <Toast toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // SCREENS 2–5: AUTHENTICATED APP SHELL
  // ─────────────────────────────────────────────────────────────────────────
  const equityReturn = currentEquity - portfolio.startingBalance;
  const equityReturnPct = (equityReturn / portfolio.startingBalance) * 100;

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#f4f8fc] dark:bg-[#080b10] text-slate-900 dark:text-slate-100">

      {/* ── Top Navbar ── */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#0f141e]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">

          {/* Logo */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab('HOME')}>
            <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center text-white shadow-sm">
              <Zap size={18} className="fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">TradeCraft</span>
                <span className="hidden sm:inline text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-100 dark:border-sky-900/60">
                  Paper Trading
                </span>
              </div>
            </div>
          </div>

          {/* Nav Tabs */}
          <nav className="flex items-center gap-0.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl text-xs font-semibold">
            {([
              { id: 'TRADE', label: 'Trading Desk', icon: <BarChart2 size={13} /> },
              { id: 'ANALYTICS', label: 'Portfolio', icon: <Activity size={13} /> },
              { id: 'LEARN', label: 'Academy', icon: <BookOpen size={13} /> },
              { id: 'SCENARIOS', label: 'Regimes', icon: <Compass size={13} /> },
            ] as const).map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </nav>

          {/* Right: Equity + Controls */}
          <div className="flex items-center gap-2">
            {/* Live Equity */}
            <div className="hidden sm:block text-right">
              <span className="text-[10px] text-slate-400 block font-mono">Portfolio Equity</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                ₹{currentEquity.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </span>
            </div>
            <div className={`hidden sm:block text-[11px] font-semibold font-mono px-2 py-0.5 rounded-lg ${equityReturn >= 0 ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400' : 'text-rose-600 bg-rose-50 dark:bg-rose-950/40 dark:text-rose-400'}`}>
              {equityReturn >= 0 ? '+' : ''}{equityReturnPct.toFixed(2)}%
            </div>

            {/* Theme toggle */}
            <button onClick={toggleTheme} className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition" title="Toggle theme">
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            {/* Reset */}
            <button
              onClick={handleResetMarket}
              className="p-2 rounded-xl text-slate-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:text-rose-500 transition"
              title="Reset portfolio & market"
            >
              <RotateCcw size={15} />
            </button>

            {/* AI Coach */}
            <button
              onClick={() => setIsTutorOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-900 text-xs font-semibold transition"
            >
              <Bot size={14} />
              <span className="hidden sm:inline">AI Coach</span>
              {adviceHistory.length > 0 && (
                <span className="w-4 h-4 rounded-full bg-sky-600 text-[10px] text-white font-mono flex items-center justify-center">
                  {adviceHistory.length > 9 ? '9+' : adviceHistory.length}
                </span>
              )}
            </button>

            {/* User pill */}
            {currentUser ? (
              <div className="flex items-center gap-1.5 pl-2 border-l border-slate-200 dark:border-slate-800">
                <div className="w-7 h-7 rounded-full bg-sky-600 text-white font-bold flex items-center justify-center text-xs" title={currentUser.name}>
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <button onClick={handleLogout} className="text-[11px] text-slate-400 hover:text-rose-500 transition hidden sm:block">
                  Logout
                </button>
              </div>
            ) : (
              <button onClick={() => setIsAuthModalOpen(true)} className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline">
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-5">

        {/* TAB: TRADING DESK */}
        {activeTab === 'TRADE' && (
          <div className="space-y-4">
            {showGuideBanner && (
              <div className="bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/60 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-sky-900 dark:text-sky-200">
                  <Sparkles size={14} className="text-sky-600 dark:text-sky-400 flex-shrink-0" />
                  <span>
                    <strong>Quick Start:</strong> 1. Pick a stock → 2. Set a Stop-Loss &amp; Buy → 3. Click <strong>PLAY</strong> or <strong>+5D</strong> to fast-forward and see how your decision holds up.
                  </span>
                </div>
                <button
                  onClick={() => {
                    setShowGuideBanner(false);
                    safeWriteJSON(STORAGE_KEYS.GUIDE_DISMISSED, true);
                  }}
                  className="text-sky-600 dark:text-sky-400 hover:underline font-semibold text-[11px]"
                >
                  Dismiss
                </button>
              </div>
            )}

            <SimulationControls
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying(p => !p)}
              onStepForward={handleStepSimulation}
              onFastForward5x={handleFastForward5x}
              onResetMarket={handleResetMarket}
              currentRegime={regime}
              onChangeRegime={r => { setRegime(r); regimeRef.current = r; }}
              simulationSpeedMs={simulationSpeedMs}
              onChangeSpeed={ms => setSimulationSpeedMs(ms)}
              candleCount={candleCount}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Watchlist */}
              <div className="order-3 lg:order-1 lg:col-span-3 bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800/80">
                  <span className="font-extrabold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200">Watchlist</span>
                  <span className="text-[10px] text-slate-400 font-mono">NSE EQ</span>
                </div>
                <div className="relative">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search stocks…"
                    value={watchlistSearch}
                    onChange={e => setWatchlistSearch(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div className="space-y-1 max-h-[520px] overflow-y-auto pr-0.5">
                  {filteredStocks.map(stock => {
                    const isSelected = stock.symbol === selectedStockSymbol;
                    const isPositive = stock.change >= 0;
                    const hasPosition = !!portfolio.positions[stock.symbol];
                    const isPinned = pinnedSymbols.includes(stock.symbol);
                    return (
                      <div
                        key={stock.symbol}
                        onClick={() => setSelectedStockSymbol(stock.symbol)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setSelectedStockSymbol(stock.symbol); }}
                        className={`w-full p-2.5 rounded-xl border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
                          isSelected
                            ? 'bg-sky-50/70 dark:bg-sky-950/40 border-sky-400 shadow-sm'
                            : 'bg-white dark:bg-[#0f141e] border-transparent hover:bg-slate-50 dark:hover:bg-slate-900/60'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={e => togglePinSymbol(stock.symbol, e)}
                              className={`p-0.5 rounded transition ${isPinned ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700 hover:text-amber-400'}`}
                              title={isPinned ? 'Unpin stock' : 'Pin to top'}
                            >
                              <Star size={11} className={isPinned ? 'fill-amber-400' : ''} />
                            </button>
                            <span className="font-extrabold text-xs text-slate-900 dark:text-slate-100 truncate">{stock.symbol}</span>
                            {hasPosition && <span className="w-1.5 h-1.5 rounded-full bg-sky-500 flex-shrink-0" title="You hold this" />}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate pl-4">{stock.name}</div>
                        </div>
                        <MiniSparkline candles={stock.candles} isPositive={isPositive} />
                        <div className="text-right font-mono flex-shrink-0">
                          <div className="font-bold text-xs text-slate-800 dark:text-slate-200">₹{stock.currentPrice.toFixed(2)}</div>
                          <div className={`text-[10px] font-semibold ${isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                            {isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Chart */}
              <div className="order-1 lg:order-2 lg:col-span-6 space-y-4">
                <ErrorBoundary fallbackTitle="Chart failed to render">
                  <Suspense fallback={<div className="h-[490px] rounded-2xl bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 animate-pulse" />}>
                    <CandlestickChart
                      stock={activeStock}
                      entryPrice={activePosition?.averageBuyPrice}
                      stopLoss={activePosition?.stopLoss}
                      takeProfit={activePosition?.takeProfit}
                      height={440}
                      isDark={theme === 'dark'}
                    />
                  </Suspense>
                </ErrorBoundary>
                <div className="p-3.5 rounded-xl bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 shadow-sm">
                  <div className="flex items-center gap-2">
                    <Sparkles size={13} className="text-sky-600 dark:text-sky-400" />
                    <span>Hover on candlestick to see OHLCV. Scroll to zoom. Drag to pan.</span>
                  </div>
                  <span className="font-mono text-[11px] font-bold text-sky-600 dark:text-sky-400">TV Lightweight Charts v5</span>
                </div>
              </div>

              {/* Order Ticket */}
              <div className="order-2 lg:order-3 lg:col-span-3 space-y-4">
                <OrderTicket
                  stock={activeStock}
                  availableCash={portfolio.cash}
                  holdingQuantity={activeHolding}
                  onExecuteOrder={handleExecuteOrder}
                />
                {/* Position summary if holding */}
                {activePosition && (
                  <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-2 text-xs">
                    <div className="font-extrabold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-sky-600" />
                      Open Position
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Qty</span><span className="font-mono font-semibold text-slate-900 dark:text-slate-100">{activePosition.quantity}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Avg Buy</span><span className="font-mono font-semibold text-slate-900 dark:text-slate-100">₹{activePosition.averageBuyPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Invested</span><span className="font-mono font-semibold text-slate-900 dark:text-slate-100">₹{(activePosition.quantity * activePosition.averageBuyPrice).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold">
                      <span className="text-slate-700 dark:text-slate-300">Unrealized P&L</span>
                      <span className={`font-mono ${activePosition.unrealizedPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {activePosition.unrealizedPnL >= 0 ? '+' : ''}₹{activePosition.unrealizedPnL.toFixed(2)}
                        <span className="text-[10px] ml-1">({activePosition.unrealizedPnLPercent >= 0 ? '+' : ''}{activePosition.unrealizedPnLPercent.toFixed(2)}%)</span>
                      </span>
                    </div>
                    {activePosition.stopLoss && (
                      <div className="flex justify-between text-slate-500"><span>Stop-Loss</span><span className="font-mono text-rose-500">₹{activePosition.stopLoss.toFixed(2)}</span></div>
                    )}
                    {activePosition.takeProfit && (
                      <div className="flex justify-between text-slate-500"><span>Take-Profit</span><span className="font-mono text-emerald-500">₹{activePosition.takeProfit.toFixed(2)}</span></div>
                    )}
                  </div>
                )}

                {/* Pending Limit Orders */}
                {(portfolio.pendingOrders?.length ?? 0) > 0 && (
                  <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-2.5 text-xs">
                    <div className="font-extrabold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Clock size={13} className="text-amber-500" />
                        Pending Limit Orders
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">{portfolio.pendingOrders!.length}</span>
                    </div>
                    <div className="space-y-2">
                      {portfolio.pendingOrders!.map(ord => (
                        <div key={ord.id} className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800">
                          <div>
                            <div className="font-bold text-slate-800 dark:text-slate-200">
                              <span className={ord.side === 'BUY' ? 'text-emerald-600' : 'text-rose-600'}>{ord.side}</span> {ord.quantity} {ord.symbol}
                            </div>
                            <div className="text-[10px] font-mono text-slate-500">@ Limit ₹{ord.limitPrice?.toFixed(2)}</div>
                          </div>
                          <button
                            onClick={() => handleCancelPendingOrder(ord.id)}
                            className="px-2 py-1 rounded-lg text-[10px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 transition"
                          >
                            Cancel
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB: ANALYTICS */}
        {activeTab === 'ANALYTICS' && (
          <ErrorBoundary fallbackTitle="Portfolio analytics failed to load">
            <Suspense fallback={<div className="h-64 rounded-2xl bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 animate-pulse" />}>
              <AnalyticsDashboard
                portfolio={portfolio}
                stocks={stocks}
                onSquareOffPosition={handleSquareOff}
              />
            </Suspense>
          </ErrorBoundary>
        )}

        {/* TAB: LEARNING ACADEMY */}
        {activeTab === 'LEARN' && (
          <ErrorBoundary fallbackTitle="Learning Academy failed to load">
            <Suspense fallback={<div className="h-64 rounded-2xl bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 animate-pulse" />}>
              <LearningModule
                completedLessonIds={completedLessonIds}
                onCompleteLesson={handleCompleteLesson}
                onOpenSimulatorForConcept={symbol => { setSelectedStockSymbol(symbol); setActiveTab('TRADE'); }}
              />
            </Suspense>
          </ErrorBoundary>
        )}

        {/* TAB: MARKET REGIMES */}
        {activeTab === 'SCENARIOS' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Market Regime Stress Tests</h2>
              <p className="text-xs text-slate-500 mt-1">
                Experience simulated historical market conditions — bull rallies, flash crashes, sideways chop — without risking real capital. Click to launch, then switch to the Trading Desk.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {MARKET_SCENARIOS.map(scenario => (
                <div key={scenario.id} className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4 flex flex-col justify-between hover:border-sky-400 transition-all">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded border ${
                        scenario.regime === 'BULL' ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900'
                        : scenario.regime === 'BEAR' || scenario.regime === 'CRASH' ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900'
                        : 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-900'
                      }`}>
                        {scenario.regime.replace('_', ' ')}
                      </span>
                      <span className="text-xs font-mono text-slate-400">Target: {scenario.targetSymbol}</span>
                    </div>
                    <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-base">{scenario.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{scenario.story}</p>
                    <div className="p-3 bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-xl text-xs space-y-1">
                      <span className="text-sky-700 dark:text-sky-400 font-bold block text-[11px]">Learning Objective:</span>
                      <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">{scenario.lessonObjective}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSelectScenario(scenario)}
                    className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 active:scale-[0.98] text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-sm"
                  >
                    <Play size={13} className="fill-current" />
                    <span>Launch Scenario</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0f141e] py-4 px-6 text-center text-xs text-slate-400">
        TradeCraft Paper Trading • Educational Simulation Only • No Real Money Involved
      </footer>

      {/* AI Coach Drawer */}
      <TutorDrawer
        isOpen={isTutorOpen}
        onClose={() => setIsTutorOpen(false)}
        advice={activeAdvice}
        adviceHistory={adviceHistory}
        onSelectHistoricalAdvice={adv => setActiveAdvice(adv)}
      />

      {/* Auth Modals */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} onSuccess={handleAuthSuccess} />
      {currentUser && <OnboardingModal isOpen={isOnboardingOpen} user={currentUser} onComplete={handleOnboardingComplete} />}

      {/* Toast Notifications */}
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
