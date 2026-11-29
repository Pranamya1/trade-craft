import React, { useState } from 'react';
import { 
  X, 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles,
  Zap
} from 'lucide-react';
import { UserProfile } from '../types/market';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: UserProfile, isNewUser: boolean) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [mode, setMode] = useState<'LOGIN' | 'SIGNUP'>('SIGNUP');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    if (mode === 'SIGNUP' && !name.trim()) {
      setError('Please enter your full name or trader handle.');
      return;
    }

    // Realistic client-side auth simulation with local storage persistence
    const savedUsers = JSON.parse(localStorage.getItem('tradecraft_registered_users') || '[]');

    if (mode === 'LOGIN') {
      const existingUser = savedUsers.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
      if (!existingUser) {
        // Automatically create account for ease of testing or provide smooth feedback
        const newUser: UserProfile = {
          id: 'USR-' + Date.now(),
          name: email.split('@')[0],
          email,
          experienceLevel: 'BEGINNER',
          primaryGoal: 'LEARN_BASICS',
          riskTolerance: 'CONSERVATIVE',
          startingBalance: 100000,
          createdAt: Date.now(),
          hasCompletedOnboarding: false
        };
        savedUsers.push({ ...newUser, password });
        localStorage.setItem('tradecraft_registered_users', JSON.stringify(savedUsers));
        onSuccess(newUser, true);
        return;
      }

      onSuccess(existingUser, !existingUser.hasCompletedOnboarding);
    } else {
      // SIGNUP
      const newUser: UserProfile = {
        id: 'USR-' + Date.now(),
        name,
        email,
        experienceLevel: 'BEGINNER',
        primaryGoal: 'LEARN_BASICS',
        riskTolerance: 'CONSERVATIVE',
        startingBalance: 100000,
        createdAt: Date.now(),
        hasCompletedOnboarding: false
      };

      savedUsers.push({ ...newUser, password });
      localStorage.setItem('tradecraft_registered_users', JSON.stringify(savedUsers));
      onSuccess(newUser, true);
    }
  };

  const handleDemoQuickLogin = () => {
    const demoUser: UserProfile = {
      id: 'USR-DEMO-TRADER',
      name: 'Alex Rivera',
      email: 'alex.trader@tradecraft.sim',
      experienceLevel: 'BEGINNER',
      primaryGoal: 'LEARN_BASICS',
      riskTolerance: 'MODERATE',
      startingBalance: 100000,
      createdAt: Date.now(),
      hasCompletedOnboarding: true
    };
    onSuccess(demoUser, false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 relative overflow-hidden">
        {/* Top ambient glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-2 bg-gradient-to-r from-indigo-500 to-emerald-400 blur-sm" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div className="text-center space-y-1.5 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-400 flex items-center justify-center text-white mx-auto shadow-lg shadow-indigo-600/20">
            <Zap size={22} className="fill-current" />
          </div>
          <h3 className="text-xl font-bold text-slate-100">
            {mode === 'SIGNUP' ? 'Create Your Sim Account' : 'Welcome Back, Trader'}
          </h3>
          <p className="text-xs text-slate-400">
            {mode === 'SIGNUP' 
              ? 'Join TradeCraft to track lessons, unlock simulations, and receive AI coaching.' 
              : 'Sign in to access your portfolio, trade history, and lesson progress.'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 p-1 bg-slate-950 rounded-xl border border-slate-800 mb-5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => { setMode('SIGNUP'); setError(''); }}
            className={`py-2 rounded-lg transition ${
              mode === 'SIGNUP' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => { setMode('LOGIN'); setError(''); }}
            className={`py-2 rounded-lg transition ${
              mode === 'LOGIN' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Log In
          </button>
        </div>

        {/* Error notice */}
        {error && (
          <div className="mb-4 p-2.5 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle size={15} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {mode === 'SIGNUP' && (
            <div className="space-y-1">
              <label className="text-slate-300 font-medium">Your Name / Trader Handle</label>
              <div className="relative">
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-slate-300 font-medium">Email Address</label>
            <div className="relative">
              <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-slate-300 font-medium">Password</label>
            <div className="relative">
              <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-xs tracking-wider uppercase transition shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-1.5"
          >
            <span>{mode === 'SIGNUP' ? 'Create Account & Begin' : 'Sign In to Trade'}</span>
            <ArrowRight size={14} />
          </button>
        </form>

        {/* Fast Demo One-Click Access */}
        <div className="mt-5 pt-4 border-t border-slate-800 text-center space-y-2">
          <p className="text-[11px] text-slate-500">Want to test without filling credentials?</p>
          <button
            type="button"
            onClick={handleDemoQuickLogin}
            className="w-full py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold flex items-center justify-center gap-2 transition"
          >
            <Sparkles size={14} className="text-amber-400" />
            <span>Instant Demo Trader Login (1-Click)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
