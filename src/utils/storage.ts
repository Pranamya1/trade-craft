import { Portfolio, UserProfile } from '../types/market';

/**
 * Pluggable persistence interface.
 * Currently backed by localStorage for zero-backend demo mode.
 * At launch, swap these methods with Firebase / Supabase / REST calls in this single file.
 */
export const STORAGE_KEYS = {
  THEME: 'tradecraft_theme',
  USER: 'tradecraft_current_user',
  REGISTERED_USERS: 'tradecraft_registered_users',
  PORTFOLIO: 'tradecraft_portfolio',
  LESSONS: 'tradecraft_completed_lessons',
  PINNED: 'tradecraft_pinned_stocks',
  GUIDE_DISMISSED: 'tradecraft_guide_dismissed',
} as const;

export function safeReadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeWriteJSON<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota / private-browsing errors gracefully
  }
}

export const DEFAULT_PORTFOLIO: Portfolio = {
  cash: 100000,
  startingBalance: 100000,
  positions: {},
  pendingOrders: [],
  tradeHistory: [],
  realizedPnL: 0,
  totalFeesPaid: 0,
  dailySnapshots: [],
};

export const StorageService = {
  loadPortfolio(): Portfolio {
    const parsed = safeReadJSON<Partial<Portfolio>>(STORAGE_KEYS.PORTFOLIO, {});
    return {
      ...DEFAULT_PORTFOLIO,
      ...parsed,
      positions: parsed.positions ?? {},
      pendingOrders: parsed.pendingOrders ?? [],
      tradeHistory: parsed.tradeHistory ?? [],
      dailySnapshots: parsed.dailySnapshots ?? [],
    };
  },
  savePortfolio(portfolio: Portfolio): void {
    safeWriteJSON(STORAGE_KEYS.PORTFOLIO, portfolio);
  },
  loadUser(): UserProfile | null {
    return safeReadJSON<UserProfile | null>(STORAGE_KEYS.USER, null);
  },
  saveUser(user: UserProfile | null): void {
    if (user) safeWriteJSON(STORAGE_KEYS.USER, user);
    else {
      try { localStorage.removeItem(STORAGE_KEYS.USER); } catch { /* ignore */ }
    }
  },
  loadCompletedLessons(): string[] {
    return safeReadJSON<string[]>(STORAGE_KEYS.LESSONS, []);
  },
  saveCompletedLessons(ids: string[]): void {
    safeWriteJSON(STORAGE_KEYS.LESSONS, ids);
  },
  loadPinnedStocks(): string[] {
    return safeReadJSON<string[]>(STORAGE_KEYS.PINNED, ['RELIANCE']);
  },
  savePinnedStocks(symbols: string[]): void {
    safeWriteJSON(STORAGE_KEYS.PINNED, symbols);
  },
};
