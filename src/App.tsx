import React, { useState, useEffect, useRef } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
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
  Play
} from 'lucide-react';

import { StockQuote, Portfolio, MarketRegime, TutorAdvice, OrderSide, OrderType, UserProfile } from './types/market';
import { INITIAL_STOCKS } from './data/initialStocks';
import { MARKET_SCENARIOS } from './data/scenarios';
import { LESSONS } from './data/lessons';
import { TradingEngine } from './engine/TradingEngine';
import { MarketSimulationEngine } from './engine/MarketSimulationEngine';
import { AITutorEngine } from './engine/AITutorEngine';

import { CandlestickChart } from './components/CandlestickChart';
import { SimulationControls } from './components/SimulationControls';
import { OrderTicket } from './components/OrderTicket';
import { LearningModule } from './components/LearningModule';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { TutorDrawer } from './components/TutorDrawer';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { OnboardingModal } from './components/OnboardingModal';

export default function App() {
  // Theme state: Alice Blue (light) vs Obsidian Black (dark)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('tradecraft_theme') as 'light' | 'dark') || 'light';
  });

  // Apply dark class to html document root and body
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    if (theme === 'dark') {
      root.classList.add('dark');
      body.classList.add('dark');
    } else {
      root.classList.remove('dark');
      body.classList.remove('dark');
    }
    localStorage.setItem('tradecraft_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Navigation tabs - defaulting to 'HOME' (Landing Page)
  const [activeTab, setActiveTab] = useState<'HOME' | 'TRADE' | 'LEARN' | 'SCENARIOS' | 'ANALYTICS'>('HOME');

  // User Profile & Authentication State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('tradecraft_current_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);

  // Simulation & Market State
  const [stocks, setStocks] = useState<StockQuote[]>(INITIAL_STOCKS);
  const [selectedStockSymbol, setSelectedStockSymbol] = useState<string>('RELIANCE');
  const [watchlistSearch, setWatchlistSearch] = useState<string>('');
  const [regime, setRegime] = useState<MarketRegime>('BULL');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [simulationSpeedMs, setSimulationSpeedMs] = useState<number>(1200);

  // Portfolio State (Starting with ₹1,00,000)
  const [portfolio, setPortfolio] = useState<Portfolio>(() => {
    const saved = localStorage.getItem('tradecraft_portfolio');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return {
      cash: 100000,
      startingBalance: 100000,
      positions: {},
      tradeHistory: [],
      realizedPnL: 0,
      totalFeesPaid: 0,
      dailySnapshots: []
    };
  });

  // Curriculum completion state
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('tradecraft_completed_lessons');
    return saved ? JSON.parse(saved) : ['lesson-1'];
  });

  // AI Tutor Drawer State
  const [isTutorOpen, setIsTutorOpen] = useState<boolean>(false);
  const [activeAdvice, setActiveAdvice] = useState<TutorAdvice | null>(null);
  const [adviceHistory, setAdviceHistory] = useState<TutorAdvice[]>([]);

  const activeStock = stocks.find(s => s.symbol === selectedStockSymbol) || stocks[0];
  const activeHolding = portfolio.positions[selectedStockSymbol]?.quantity || 0;
  const activePosition = portfolio.positions[selectedStockSymbol];

  useEffect(() => {
    localStorage.setItem('tradecraft_portfolio', JSON.stringify(portfolio));
  }, [portfolio]);

  useEffect(() => {
    localStorage.setItem('tradecraft_completed_lessons', JSON.stringify(completedLessonIds));
  }, [completedLessonIds]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('tradecraft_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('tradecraft_current_user');
    }
  }, [currentUser]);

  // Simulation Timer Loop
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        handleStepSimulation();
      }, simulationSpeedMs);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, simulationSpeedMs, regime, stocks, portfolio]);

  const handleStepSimulation = () => {
    setStocks(prevStocks => {
      const updated = MarketSimulationEngine.stepAllStocks(prevStocks, regime);
      const stockMap = Object.fromEntries(updated.map(s => [s.symbol, s]));
      setPortfolio(p => TradingEngine.markToMarket(p, stockMap));
      return updated;
    });
  };

  const handleFastForward5x = () => {
    let currentStocks = stocks;
    for (let i = 0; i < 5; i++) {
      currentStocks = MarketSimulationEngine.stepAllStocks(currentStocks, regime);
    }
    setStocks(currentStocks);
    const stockMap = Object.fromEntries(currentStocks.map(s => [s.symbol, s]));
    setPortfolio(p => TradingEngine.markToMarket(p, stockMap));
  };

  const handleResetMarket = () => {
    setStocks(INITIAL_STOCKS);
    setPortfolio({
      cash: 100000,
      startingBalance: 100000,
      positions: {},
      tradeHistory: [],
      realizedPnL: 0,
      totalFeesPaid: 0,
      dailySnapshots: []
    });
    setIsPlaying(false);
  };

  const handleExecuteOrder = (orderData: {
    symbol: string;
    side: OrderSide;
    type: OrderType;
    quantity: number;
    price: number;
    stopLoss?: number;
    takeProfit?: number;
  }) => {
    try {
      if (orderData.side === 'BUY') {
        const validation = TradingEngine.validateBuy(portfolio, orderData.symbol, orderData.quantity, orderData.price);
        if (!validation.valid) {
          alert(validation.reason);
          return;
        }

        const { updatedPortfolio, trade } = TradingEngine.executeBuy(portfolio, {
          symbol: orderData.symbol,
          quantity: orderData.quantity,
          price: orderData.price,
          orderType: orderData.type,
          stopLoss: orderData.stopLoss,
          takeProfit: orderData.takeProfit
        });
        setPortfolio(updatedPortfolio);

        const advice = AITutorEngine.analyzeTradeExecution(
          trade,
          updatedPortfolio,
          activeStock,
          orderData.stopLoss,
          orderData.takeProfit
        );

        if (advice) {
          setActiveAdvice(advice);
          setAdviceHistory(prev => [advice, ...prev]);
          setIsTutorOpen(true);
        }
      } else {
        const validation = TradingEngine.validateSell(portfolio, orderData.symbol, orderData.quantity);
        if (!validation.valid) {
          alert(validation.reason);
          return;
        }

        const { updatedPortfolio, trade } = TradingEngine.executeSell(portfolio, {
          symbol: orderData.symbol,
          quantity: orderData.quantity,
          price: orderData.price,
          orderType: orderData.type
        });
        setPortfolio(updatedPortfolio);

        const exitAdvice = AITutorEngine.analyzeTradeExit(trade, updatedPortfolio);
        setActiveAdvice(exitAdvice);
        setAdviceHistory(prev => [exitAdvice, ...prev]);
        setIsTutorOpen(true);
      }
    } catch (err: any) {
      alert(err.message || 'Execution error');
    }
  };

  const handleAuthSuccess = (user: UserProfile, needsOnboarding: boolean) => {
    setCurrentUser(user);
    setIsAuthModalOpen(false);
    if (needsOnboarding || !user.hasCompletedOnboarding) {
      setIsOnboardingOpen(true);
    } else {
      setActiveTab('TRADE');
    }
  };

  const handleOnboardingComplete = (updatedUser: UserProfile) => {
    setCurrentUser(updatedUser);
    setIsOnboardingOpen(false);
    setActiveTab('TRADE');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('HOME');
  };

  const handleCompleteLesson = (lessonId: string) => {
    if (!completedLessonIds.includes(lessonId)) {
      setCompletedLessonIds(prev => [...prev, lessonId]);
    }
  };

  const handleSelectScenario = (scenario: typeof MARKET_SCENARIOS[0]) => {
    setSelectedStockSymbol(scenario.targetSymbol);
    setRegime(scenario.regime);
    setActiveTab('TRADE');
    setIsPlaying(true);
  };

  const currentEquity = TradingEngine.getPortfolioEquity(portfolio);

  // Filter stocks by search
  const filteredStocks = stocks.filter(s => 
    s.symbol.toLowerCase().includes(watchlistSearch.toLowerCase()) || 
    s.name.toLowerCase().includes(watchlistSearch.toLowerCase())
  );

  // SCREEN 1: LANDING PAGE
  if (activeTab === 'HOME') {
    return (
      <>
        <LandingPage
          onStartTrading={() => {
            if (!currentUser) setIsAuthModalOpen(true);
            else setActiveTab('TRADE');
          }}
          onExploreCurriculum={() => setActiveTab('LEARN')}
          onExploreScenarios={() => setActiveTab('SCENARIOS')}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          currentUser={currentUser}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
        {currentUser && (
          <OnboardingModal
            isOpen={isOnboardingOpen}
            user={currentUser}
            onComplete={handleOnboardingComplete}
          />
        )}
      </>
    );
  }

  // SCREENS 2 - 6: AUTHENTICATED APP SHELL
  return (
    <div className="min-h-screen flex flex-col font-sans transition-colors duration-200 bg-[#f4f8fc] dark:bg-[#080b10] text-slate-900 dark:text-slate-100">
      {/* Institutional Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#0f141e]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Logo & Brand */}
          <div 
            className="flex items-center gap-2.5 cursor-pointer"
            onClick={() => setActiveTab('HOME')}
          >
            <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center text-white shadow-sm font-bold text-sm">
              <Zap size={18} className="fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">TradeCraft</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-100 dark:border-sky-900/60">
                  Paper Trading
                </span>
              </div>
            </div>
          </div>

          {/* Clean Consumer Tabs */}
          <nav className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setActiveTab('TRADE')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition ${
                activeTab === 'TRADE'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <BarChart2 size={13} />
              <span>Trading Desk</span>
            </button>

            <button
              onClick={() => setActiveTab('ANALYTICS')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition ${
                activeTab === 'ANALYTICS'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Activity size={13} />
              <span>Portfolio & Holdings</span>
            </button>

            <button
              onClick={() => setActiveTab('LEARN')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition ${
                activeTab === 'LEARN'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <BookOpen size={13} />
              <span>Academy</span>
            </button>

            <button
              onClick={() => setActiveTab('SCENARIOS')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition ${
                activeTab === 'SCENARIOS'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Compass size={13} />
              <span>Market Regimes</span>
            </button>
          </nav>

          {/* Right Header Status: Balance, Theme & Coach Drawer */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <span className="text-[10px] text-slate-400 block font-mono">Portfolio Equity</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                ₹{currentEquity.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </span>
            </div>

            {/* Theme Switcher Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            {/* AI Coach Button */}
            <button
              onClick={() => setIsTutorOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-900 text-xs font-semibold transition"
            >
              <Bot size={14} />
              <span>Coach</span>
              {adviceHistory.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-sky-600 text-[10px] text-white font-mono">
                  {adviceHistory.length}
                </span>
              )}
            </button>

            {/* User Profile Pill */}
            {currentUser && (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
                <div 
                  className="w-7 h-7 rounded-full bg-sky-600 text-white font-bold flex items-center justify-center text-xs"
                  title={`${currentUser.name} (${currentUser.experienceLevel})`}
                >
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <button
                  onClick={handleLogout}
                  className="text-[11px] text-slate-400 hover:text-rose-500 transition"
                >
                  Exit
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-5">
        {/* TAB 1: 3-COLUMN TRADING DESK */}
        {activeTab === 'TRADE' && (
          <div className="space-y-4">
            {/* Simulation Controls Strip */}
            <SimulationControls
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying(!isPlaying)}
              onStepForward={handleStepSimulation}
              onFastForward5x={handleFastForward5x}
              onResetMarket={handleResetMarket}
              currentRegime={regime}
              onChangeRegime={(r) => setRegime(r)}
              simulationSpeedMs={simulationSpeedMs}
              onChangeSpeed={(ms) => setSimulationSpeedMs(ms)}
            />

            {/* 3-Column Layout (Watchlist 25% | TV Chart 50% | Order Ticket 25%) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: Watchlist (3 cols) */}
              <div className="lg:col-span-3 bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800/80">
                  <span className="font-extrabold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200">Watchlist</span>
                  <span className="text-[10px] text-slate-400 font-mono">NSE EQ</span>
                </div>

                {/* Search */}
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search stocks..."
                    value={watchlistSearch}
                    onChange={(e) => setWatchlistSearch(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-sky-500"
                  />
                </div>

                {/* List */}
                <div className="space-y-1 max-h-[500px] overflow-y-auto pr-1">
                  {filteredStocks.map((stock) => {
                    const isSelected = stock.symbol === selectedStockSymbol;
                    const isPositive = stock.change >= 0;

                    return (
                      <button
                        key={stock.symbol}
                        onClick={() => setSelectedStockSymbol(stock.symbol)}
                        className={`w-full p-2.5 rounded-xl border text-left transition flex items-center justify-between ${
                          isSelected
                            ? 'bg-sky-50/70 dark:bg-sky-950/40 border-sky-400 text-slate-900 dark:text-white shadow-sm'
                            : 'bg-white dark:bg-[#0f141e] border-transparent hover:bg-slate-50 dark:hover:bg-slate-900/60'
                        }`}
                      >
                        <div>
                          <div className="font-extrabold text-xs text-slate-900 dark:text-slate-100">{stock.symbol}</div>
                          <div className="text-[10px] text-slate-400 truncate max-w-[110px]">{stock.name}</div>
                        </div>

                        <div className="text-right font-mono">
                          <div className="font-bold text-xs text-slate-800 dark:text-slate-200">
                            ₹{stock.currentPrice.toFixed(2)}
                          </div>
                          <div className={`text-[10px] font-semibold ${isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                            {isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Center Column: TradingView Chart (6 cols) */}
              <div className="lg:col-span-6 space-y-4">
                <CandlestickChart
                  stock={activeStock}
                  entryPrice={activePosition?.averageBuyPrice}
                  stopLoss={activePosition?.stopLoss}
                  takeProfit={activePosition?.takeProfit}
                  height={440}
                  isDark={theme === 'dark'}
                />

                <div className="p-3.5 rounded-xl bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 shadow-sm">
                  <div className="flex items-center gap-2">
                    <Sparkles size={14} className="text-sky-600 dark:text-sky-400" />
                    <span>Crosshair active: hover any candlestick to see exact open, high, low, and close figures.</span>
                  </div>
                  <span className="font-mono text-[11px] font-bold text-sky-600 dark:text-sky-400">TV v5 Canvas</span>
                </div>
              </div>

              {/* Right Column: Order Ticket (3 cols) */}
              <div className="lg:col-span-3 space-y-4">
                <OrderTicket
                  stock={activeStock}
                  availableCash={portfolio.cash}
                  holdingQuantity={activeHolding}
                  onExecuteOrder={handleExecuteOrder}
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PORTFOLIO HOLDINGS & DISCIPLINE ANALYTICS */}
        {activeTab === 'ANALYTICS' && (
          <AnalyticsDashboard
            portfolio={portfolio}
            stocks={stocks}
          />
        )}

        {/* TAB 3: LEARNING ACADEMY */}
        {activeTab === 'LEARN' && (
          <LearningModule
            completedLessonIds={completedLessonIds}
            onCompleteLesson={handleCompleteLesson}
          />
        )}

        {/* TAB 4: MARKET REGIME LAB */}
        {activeTab === 'SCENARIOS' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-1">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Market Regime Stress Tests</h2>
              <p className="text-xs text-slate-500">
                Experience simulated historical market regimes like bull rallies, sudden macro flash crashes, and sideways chops without risking real capital.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {MARKET_SCENARIOS.map((scenario) => (
                <div
                  key={scenario.id}
                  className="bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4 flex flex-col justify-between hover:border-sky-400 transition"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-900">
                        {scenario.regime}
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
                    className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-sm"
                  >
                    <Play size={13} className="fill-current" />
                    <span>Launch Scenario in Sandbox</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Slide-In AI Coach Drawer */}
      <TutorDrawer
        isOpen={isTutorOpen}
        onClose={() => setIsTutorOpen(false)}
        advice={activeAdvice}
        adviceHistory={adviceHistory}
        onSelectHistoricalAdvice={(adv) => setActiveAdvice(adv)}
      />

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0f141e] py-4 px-6 text-center text-xs text-slate-500">
        TradeCraft Paper Trading Platform • Educational Simulation Only • Practice Without Risk
      </footer>
    </div>
  );
}
