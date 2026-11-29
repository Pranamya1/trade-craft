import React, { useState } from 'react';
import { 
  X, 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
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
      setError('Please enter your email and password.');
      return;
    }

    if (mode === 'SIGNUP' && !name.trim()) {
      setError('Please enter your name.');
      return;
    }

    const savedUsers = JSON.parse(localStorage.getItem('tradecraft_registered_users') || '[]');

    if (mode === 'LOGIN') {
      const existingUser = savedUsers.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
      if (!existingUser) {
        // Auto-create for testing convenience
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

  const handleDemoLogin = () => {
    const demoUser: UserProfile = {
      id: 'USR-DEMO',
      name: 'Priya Sharma',
      email: 'priya.trader@tradecraft.sim',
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-white dark:bg-[#0f141e] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-7 relative space-y-5">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div className="text-center space-y-1">
          <div className="w-9 h-9 rounded-lg bg-sky-600 flex items-center justify-center text-white mx-auto shadow-sm">
            <Zap size={20} className="fill-current" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {mode === 'SIGNUP' ? 'Create Free Practice Account' : 'Welcome back to TradeCraft'}
          </h3>
          <p className="text-xs text-slate-500">
            {mode === 'SIGNUP' 
              ? 'Get ₹1,00,000 in virtual funds to practice without risk.' 
              : 'Log in to view your open positions and lesson progress.'}
          </p>
        </div>

        {/* Tab switch */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl text-xs font-semibold">
          <button
            type="button"
            onClick={() => { setMode('SIGNUP'); setError(''); }}
            className={`py-2 rounded-lg transition ${
              mode === 'SIGNUP' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => { setMode('LOGIN'); setError(''); }}
            className={`py-2 rounded-lg transition ${
              mode === 'LOGIN' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'
            }`}
          >
            Log In
          </button>
        </div>

        {error && (
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle size={15} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {mode === 'SIGNUP' && (
            <div className="space-y-1">
              <label className="text-slate-700 dark:text-slate-300 font-semibold">Your Name</label>
              <div className="relative">
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-sky-500 transition"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-slate-700 dark:text-slate-300 font-semibold">Email Address</label>
            <div className="relative">
              <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-sky-500 transition"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-slate-700 dark:text-slate-300 font-semibold">Password</label>
            <div className="relative">
              <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-sky-500 transition"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-2 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs transition shadow-sm flex items-center justify-center gap-1.5"
          >
            <span>{mode === 'SIGNUP' ? 'Create Account & Begin' : 'Sign In to Simulator'}</span>
            <ArrowRight size={14} />
          </button>
        </form>

        {/* 1-Click Demo */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
          <button
            type="button"
            onClick={handleDemoLogin}
            className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 transition"
          >
            <Sparkles size={14} className="text-sky-600 dark:text-sky-400" />
            <span>Instant Demo Login (1-Click)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
