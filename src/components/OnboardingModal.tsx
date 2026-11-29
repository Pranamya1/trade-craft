import React, { useState } from 'react';
import { 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  ShieldCheck, 
  TrendingUp, 
  BrainCircuit, 
  Target,
  Zap
} from 'lucide-react';
import { UserProfile } from '../types/market';

interface OnboardingModalProps {
  isOpen: boolean;
  user: UserProfile;
  onComplete: (updatedUser: UserProfile) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  user,
  onComplete
}) => {
  const [step, setStep] = useState<number>(1);
  const [experienceLevel, setExperienceLevel] = useState<UserProfile['experienceLevel']>(user.experienceLevel || 'BEGINNER');
  const [primaryGoal, setPrimaryGoal] = useState<UserProfile['primaryGoal']>(user.primaryGoal || 'LEARN_BASICS');
  const [riskTolerance, setRiskTolerance] = useState<UserProfile['riskTolerance']>(user.riskTolerance || 'CONSERVATIVE');

  if (!isOpen) return null;

  const handleFinish = () => {
    const updated: UserProfile = {
      ...user,
      experienceLevel,
      primaryGoal,
      riskTolerance,
      hasCompletedOnboarding: true
    };
    onComplete(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg bg-white dark:bg-[#0f141e] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6">
        {/* Step Indicator Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-900 flex items-center justify-center text-sky-600 dark:text-sky-400 font-bold text-xs">
              {step}/3
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Setup Your Learning Desk</h3>
              <p className="text-[11px] text-slate-500">Personalize your AI Coach & trading rules</p>
            </div>
          </div>

          <div className="flex gap-1.5">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`w-6 h-1.5 rounded-full transition-all ${
                  s === step ? 'bg-sky-600 w-8' : s < step ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>

        {/* STEP 1: Experience Level */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">What is your stock market experience?</h4>
              <p className="text-xs text-slate-500 mt-0.5">This adjusts the AI Coach to explain concepts in simple, jargon-free words.</p>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  id: 'BEGINNER',
                  title: 'Complete Beginner',
                  desc: 'Never traded before. I want simple explanations and safe practice.',
                  icon: <Sparkles className="text-amber-500" size={18} />
                },
                {
                  id: 'INTERMEDIATE',
                  title: 'Intermediate Trader',
                  desc: 'I know basic charts & candlesticks, but need to build consistent discipline.',
                  icon: <TrendingUp className="text-sky-500" size={18} />
                },
                {
                  id: 'ADVANCED',
                  title: 'Experienced Trader',
                  desc: 'Focus on curb-checking emotional revenge trades and volatility drawdowns.',
                  icon: <Target className="text-emerald-500" size={18} />
                }
              ].map((lvl) => (
                <button
                  key={lvl.id}
                  onClick={() => setExperienceLevel(lvl.id as any)}
                  className={`w-full text-left p-3.5 rounded-xl border transition flex items-start gap-3 ${
                    experienceLevel === lvl.id
                      ? 'bg-sky-50/60 dark:bg-sky-950/40 border-sky-400 text-slate-900 dark:text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <div className="mt-0.5">{lvl.icon}</div>
                  <div className="flex-1">
                    <div className="font-bold text-xs text-slate-900 dark:text-slate-100">{lvl.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{lvl.desc}</div>
                  </div>
                  {experienceLevel === lvl.id && (
                    <CheckCircle2 size={16} className="text-sky-600 dark:text-sky-400 flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: Primary Goal */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">What is your primary goal?</h4>
              <p className="text-xs text-slate-500 mt-0.5">We will tailor scenario stress tests to match your focus.</p>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  id: 'LEARN_BASICS',
                  title: 'Learn How the Market Moves',
                  desc: 'Understand order books, bid-ask spreads, and candlestick patterns.',
                  icon: <TrendingUp className="text-sky-500" size={18} />
                },
                {
                  id: 'RISK_MANAGEMENT',
                  title: 'Practice Risk Management',
                  desc: 'Master Stop-Loss brackets, the 1-2% rule, and risk/reward calculations.',
                  icon: <ShieldCheck className="text-emerald-500" size={18} />
                },
                {
                  id: 'CURB_EMOTIONS',
                  title: 'Overcome FOMO & Panic Selling',
                  desc: 'Simulate high-volatility crashes and train yourself not to panic.',
                  icon: <BrainCircuit className="text-purple-500" size={18} />
                }
              ].map((goal) => (
                <button
                  key={goal.id}
                  onClick={() => setPrimaryGoal(goal.id as any)}
                  className={`w-full text-left p-3.5 rounded-xl border transition flex items-start gap-3 ${
                    primaryGoal === goal.id
                      ? 'bg-sky-50/60 dark:bg-sky-950/40 border-sky-400 text-slate-900 dark:text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <div className="mt-0.5">{goal.icon}</div>
                  <div className="flex-1">
                    <div className="font-bold text-xs text-slate-900 dark:text-slate-100">{goal.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{goal.desc}</div>
                  </div>
                  {primaryGoal === goal.id && (
                    <CheckCircle2 size={16} className="text-sky-600 dark:text-sky-400 flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: Virtual Practice Grant */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">Practice Capital Granted</h4>
              <p className="text-xs text-slate-500 mt-0.5">Your sandbox account is ready with virtual funds.</p>
            </div>

            <div className="p-5 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 space-y-2">
              <span className="text-[10px] uppercase font-bold tracking-wider text-sky-700 dark:text-sky-400">Available Simulation Balance</span>
              <div className="text-3xl font-extrabold font-mono text-slate-900 dark:text-white">
                ₹1,00,000.00
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                You can practice executing real market and limit orders. You can reset this balance at any time from your settings.
              </p>
            </div>

            <div className="space-y-1.5 pt-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Recommended Max Risk Per Trade:</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'CONSERVATIVE', label: '1% Rule (₹1,000)', sub: 'Conservative' },
                  { id: 'MODERATE', label: '2% Rule (₹2,000)', sub: 'Balanced' },
                  { id: 'AGGRESSIVE', label: '5% Rule (₹5,000)', sub: 'Aggressive' }
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRiskTolerance(r.id as any)}
                    className={`p-2.5 rounded-xl border text-center transition ${
                      riskTolerance === r.id
                        ? 'bg-sky-50 dark:bg-sky-950 border-sky-500 text-sky-800 dark:text-sky-300'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <div className="font-bold text-xs">{r.sub}</div>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">{r.label}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <ArrowLeft size={14} />
              <span>Back</span>
            </button>
          ) : <div />}

          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs flex items-center gap-1.5 transition shadow-sm"
            >
              <span>Continue</span>
              <ArrowRight size={14} />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm"
            >
              <span>Start Trading</span>
              <Zap size={14} className="fill-current" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
