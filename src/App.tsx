import React, { useState, useEffect, useRef } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  BookOpen, 
  Activity, 
  Compass, 
  Bot, 
  Sparkles, 
  RotateCcw,
  Shield, 
  Zap, 
  BarChart2, 
  Award,
  Layers,
  HelpCircle,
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

  // Selected active stock quote
  const activeStock = stocks.find(s => s.symbol === selectedStockSymbol) || stocks[0];
  const activeHolding = portfolio.positions[selectedStockSymbol]?.quantity || 0;
  const activePosition = portfolio.positions[selectedStockSymbol];

  // Auto-save portfolio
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

  // Simulation Tick Loop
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
      // Mark portfolio to market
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

  // Trade Execution Handler (Deterministic Hard Math)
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

        // AI Tutor Evaluation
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

        // AI Tutor Exit Evaluation
        const exitAdvice = AITutorEngine.analyzeTradeExit(trade, updatedPortfolio);
        setActiveAdvice(exitAdvice);
        setAdviceHistory(prev => [exitAdvice, ...prev]);
        setIsTutorOpen(true);
      }
    } catch (err: any) {
      alert(err.message || 'Execution error');
    }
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

  if (activeTab === 'HOME') {
    return (
      <>
        <LandingPage
          onStartTrading={() => {
            if (!currentUser) {
              setIsAuthModalOpen(true);
            } else {
              setActiveTab('TRADE');
            }
          }}
          onExploreCurriculum={() => setActiveTab('LEARN')}
          onExploreScenarios={() => setActiveTab('SCENARIOS')}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          currentUser={currentUser}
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur border-b border-slate-800 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Logo & Brand */}
          <div 
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => setActiveTab('HOME')}
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-emerald-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Zap size={20} className="fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-white">TradeCraft</span>
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Virtual SIM
                </span>
              </div>
              <p className="text-[10px] text-slate-400">Interactive Stock Market Simulation & Financial Learning</p>
            </div>
          </div>

          {/* Center Navigation Tabs */}
          <nav className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setActiveTab('HOME')}
              className="px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-slate-200 transition font-medium"
            >
              Overview
            </button>

            <button
              onClick={() => setActiveTab('TRADE')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-medium transition ${
                activeTab === 'TRADE'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BarChart2 size={14} />
              <span>Trading Desk</span>
            </button>

            <button
              onClick={() => setActiveTab('LEARN')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-medium transition ${
                activeTab === 'LEARN'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen size={14} />
              <span>Lessons & Quizzes</span>
              {completedLessonIds.length > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 ml-0.5" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('SCENARIOS')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-medium transition ${
                activeTab === 'SCENARIOS'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Compass size={14} />
              <span>Market Regimes</span>
            </button>

            <button
              onClick={() => setActiveTab('ANALYTICS')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-medium transition ${
                activeTab === 'ANALYTICS'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Activity size={14} />
              <span>Performance</span>
            </button>
          </nav>

          {/* Right Header Status: Equity, User Profile & AI Tutor Button */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <span className="text-[10px] text-slate-400 block font-mono">Sim Balance</span>
              <span className="font-mono font-bold text-emerald-400 text-sm">
                ₹{currentEquity.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </span>
            </div>

            <button
              onClick={() => setIsTutorOpen(true)}
              className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition"
            >
              <Bot size={15} />
              <span>AI Tutor</span>
              {adviceHistory.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-indigo-600 text-[10px] text-white font-mono">
                  {adviceHistory.length}
                </span>
              )}
            </button>

            {/* User Profile Pill & Logout */}
            {currentUser ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
                <div 
                  className="w-8 h-8 rounded-full bg-indigo-600/30 border border-indigo-500/50 flex items-center justify-center text-xs font-bold text-indigo-300"
                  title={`${currentUser.name} (${currentUser.experienceLevel})`}
                >
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <button
                  onClick={handleLogout}
                  className="text-[11px] text-slate-400 hover:text-rose-400 transition"
                  title="Sign out"
                >
                  Exit
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* TAB 1: TRADING DESK */}
        {activeTab === 'TRADE' && (
          <div className="space-y-6">
            {/* Simulation Controls Toolbar */}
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

            {/* Top Watchlist Ticker Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {stocks.map((stock) => {
                const isSelected = stock.symbol === selectedStockSymbol;
                const isPositive = stock.change >= 0;

                return (
                  <button
                    key={stock.symbol}
                    onClick={() => setSelectedStockSymbol(stock.symbol)}
                    className={`p-3 rounded-xl border text-left transition ${
                      isSelected
                        ? 'bg-indigo-950/40 border-indigo-500 shadow-md shadow-indigo-950'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-100 text-xs">{stock.symbol}</span>
                      <span className={`text-[10px] font-mono flex items-center ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {isPositive ? '+' : ''}{stock.changePercent.toFixed(1)}%
                      </span>
                    </div>
                    <div className="font-mono text-sm font-semibold text-slate-200 mt-1">
                      ₹{stock.currentPrice.toFixed(2)}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate mt-0.5">{stock.sector}</div>
                  </button>
                );
              })}
            </div>

            {/* Main Interactive Trading Canvas */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Candlestick Chart Area (8 cols) */}
              <div className="lg:col-span-8 space-y-4">
                <CandlestickChart
                  stock={activeStock}
                  entryPrice={activePosition?.averageBuyPrice}
                  stopLoss={activePosition?.stopLoss}
                  takeProfit={activePosition?.takeProfit}
                  height={380}
                />

                {/* Educational Concept Callout underneath Chart */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 flex items-start gap-3 text-xs text-slate-400">
                  <Sparkles size={16} className="text-amber-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-semibold text-slate-200">Interactive Simulation Insight:</span>{' '}
                    Use the <span className="text-indigo-400 font-mono">Fast +5D</span> button or toggle market regimes to observe how price trends, pullbacks, and volatility test your open stop-loss levels.
                  </div>
                </div>
              </div>

              {/* Order Ticket & Execution Panel (4 cols) */}
              <div className="lg:col-span-4 space-y-4">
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

        {/* TAB 2: LESSONS & STRUCTURED CURRICULUM */}
        {activeTab === 'LEARN' && (
          <LearningModule
            completedLessonIds={completedLessonIds}
            onCompleteLesson={handleCompleteLesson}
          />
        )}

        {/* TAB 3: MARKET SCENARIO SIMULATIONS */}
        {activeTab === 'SCENARIOS' && (
          <div className="space-y-6">
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-slate-100 mb-1">Guided Market Regimes & Stress Tests</h2>
              <p className="text-xs text-slate-400 max-w-2xl">
                Experience simulated historical conditions like bull market rallies, sudden liquidity flash crashes, high volatility earnings whipsaws, and sideways consolidation chops without risking real money.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {MARKET_SCENARIOS.map((scenario) => (
                <div
                  key={scenario.id}
                  className="bg-slate-900/80 border border-slate-800 hover:border-indigo-500/50 rounded-xl p-5 shadow-xl transition space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {scenario.regime}
                      </span>
                      <span className="text-xs font-mono text-slate-400">Target: {scenario.targetSymbol}</span>
                    </div>

                    <h3 className="font-bold text-slate-100 text-base">{scenario.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{scenario.story}</p>
                    
                    <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-lg text-xs space-y-1">
                      <span className="text-indigo-400 font-semibold block text-[11px]">Learning Objective:</span>
                      <p className="text-slate-400 text-[11px]">{scenario.lessonObjective}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleSelectScenario(scenario)}
                    className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition shadow-md shadow-indigo-950"
                  >
                    <Play size={13} className="fill-current" />
                    <span>Launch Scenario Simulation</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: PERFORMANCE & RISK ANALYTICS */}
        {activeTab === 'ANALYTICS' && (
          <AnalyticsDashboard
            portfolio={portfolio}
            stocks={stocks}
          />
        )}
      </main>

      {/* Slide-In AI Tutor Drawer */}
      <TutorDrawer
        isOpen={isTutorOpen}
        onClose={() => setIsTutorOpen(false)}
        advice={activeAdvice}
        adviceHistory={adviceHistory}
        onSelectHistoricalAdvice={(adv) => setActiveAdvice(adv)}
      />

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/50 py-4 px-6 text-center text-xs text-slate-500 font-mono">
        TradeCraft • Educational Financial Simulator Platform • Virtual Practice Only (Not Brokerage Advice)
      </footer>
    </div>
  );
}
