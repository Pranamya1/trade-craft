import React, { useState } from 'react';
import { 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  ShieldCheck, 
  TrendingUp, 
  BrainCircuit, 
  Compass, 
  Award,
  Zap,
  Target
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 relative overflow-hidden space-y-6">
        {/* Step Indicator Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold text-xs">
              {step}/3
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100">Trader Onboarding</h3>
              <p className="text-[11px] text-slate-400">Personalize your learning & AI tutor guidance</p>
            </div>
          </div>

          <div className="flex gap-1.5">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`w-6 h-1.5 rounded-full transition-all ${
                  s === step ? 'bg-indigo-500 w-8' : s < step ? 'bg-emerald-400' : 'bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>

        {/* STEP 1: Experience Level */}
        {step === 1 && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <h4 className="text-lg font-bold text-slate-100">What is your stock market experience?</h4>
              <p className="text-xs text-slate-400 mt-1">This tunes the AI Tutor's explanations to your vocabulary level.</p>
            </div>

            <div className="space-y-3">
              {[
                {
                  id: 'BEGINNER',
                  title: 'Complete Beginner (Never Traded)',
                  desc: 'I want plain English explanations without heavy financial jargon.',
                  icon: <Sparkles className="text-amber-400" size={18} />
                },
                {
                  id: 'INTERMEDIATE',
                  title: 'Intermediate (Know Candlesticks & Basics)',
                  desc: 'I understand support, resistance, and market orders, but struggle with risk sizing.',
                  icon: <TrendingUp className="text-indigo-400" size={18} />
                },
                {
                  id: 'ADVANCED',
                  title: 'Experienced (Looking to Polish Discipline)',
                  desc: 'Focus on curb-checking emotional revenge trades and high-beta whipsaws.',
                  icon: <Target className="text-emerald-400" size={18} />
                }
              ].map((lvl) => (
                <button
                  key={lvl.id}
                  onClick={() => setExperienceLevel(lvl.id as any)}
                  className={`w-full text-left p-4 rounded-xl border transition flex items-start gap-3.5 ${
                    experienceLevel === lvl.id
                      ? 'bg-indigo-950/40 border-indigo-500 text-white shadow-md'
                      : 'bg-slate-950/50 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="mt-0.5">{lvl.icon}</div>
                  <div className="flex-1">
                    <div className="font-bold text-sm text-slate-100">{lvl.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{lvl.desc}</div>
                  </div>
                  {experienceLevel === lvl.id && (
                    <CheckCircle2 size={18} className="text-indigo-400 flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: Primary Goal */}
        {step === 2 && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <h4 className="text-lg font-bold text-slate-100">What is your #1 goal on TradeCraft?</h4>
              <p className="text-xs text-slate-400 mt-1">We will prioritize relevant curriculum modules and scenario stress tests.</p>
            </div>

            <div className="space-y-3">
              {[
                {
                  id: 'LEARN_BASICS',
                  title: 'Master Market Mechanics & Charts',
                  desc: 'Learn bid-ask spreads, order books, and candlestick formations.',
                  icon: <Compass className="text-sky-400" size={18} />
                },
                {
                  id: 'RISK_MANAGEMENT',
                  title: 'Build Strict Risk Discipline',
                  desc: 'Master the 1-2% risk rule, stop-loss placement, and asymmetric risk/reward.',
                  icon: <ShieldCheck className="text-emerald-400" size={18} />
                },
                {
                  id: 'CURB_EMOTIONS',
                  title: 'Overcome FOMO & Panic Selling',
                  desc: 'Train under realistic simulated market crashes and volatility spikes.',
                  icon: <BrainCircuit className="text-indigo-400" size={18} />
                }
              ].map((goal) => (
                <button
                  key={goal.id}
                  onClick={() => setPrimaryGoal(goal.id as any)}
                  className={`w-full text-left p-4 rounded-xl border transition flex items-start gap-3.5 ${
                    primaryGoal === goal.id
                      ? 'bg-indigo-950/40 border-indigo-500 text-white shadow-md'
                      : 'bg-slate-950/50 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="mt-0.5">{goal.icon}</div>
                  <div className="flex-1">
                    <div className="font-bold text-sm text-slate-100">{goal.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{goal.desc}</div>
                  </div>
                  {primaryGoal === goal.id && (
                    <CheckCircle2 size={18} className="text-indigo-400 flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: Risk Tolerance & Account Grant */}
        {step === 3 && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <h4 className="text-lg font-bold text-slate-100">Your Virtual Trading Grant is Ready</h4>
              <p className="text-xs text-slate-400 mt-1">Review your initial simulation parameters.</p>
            </div>

            {/* Virtual Grant Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-950/60 to-emerald-950/30 border border-indigo-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">Starting Balance Credited</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Virtual SIM
                </span>
              </div>
              <div className="text-3xl font-extrabold font-mono text-white">
                ₹1,00,000.00
              </div>
              <p className="text-xs text-slate-300">
                You can reset this capital at any time. All trades execute in a sandboxed deterministic engine without real money risk.
              </p>
            </div>

            {/* Risk tolerance picker */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300">Set Recommended Max Risk Per Trade:</label>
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
                        ? 'bg-indigo-600/30 border-indigo-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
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

        {/* Footer Navigation Buttons */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <ArrowLeft size={14} />
              <span>Back</span>
            </button>
          ) : <div />}

          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 transition shadow-lg shadow-indigo-600/20"
            >
              <span>Continue</span>
              <ArrowRight size={14} />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-lg shadow-emerald-600/20"
            >
              <span>Enter Trading Desk</span>
              <Zap size={14} className="fill-current" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
