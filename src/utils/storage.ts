import { createSampleGoal, createSampleTransactions } from '../data/sampleData';
import { SavingsGoal, ThemeMode, Transaction } from '../types/finance';

const STORAGE_KEYS = {
  INITIALIZED: 'moneywise_initialized_v1',
  TRANSACTIONS: 'moneywise_transactions_v1',
  GOAL: 'moneywise_goal_v1',
  MONTHLY_BUDGET: 'moneywise_monthly_budget_v1',
  THEME: 'moneywise_theme_v1',
  PROFILE_NAME: 'moneywise_profile_name_v1',
} as const;

export const DEFAULT_MONTHLY_BUDGET = 1500;

function safeReadJSON<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWriteJSON(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export interface PersistedState {
  transactions: Transaction[];
  goal: SavingsGoal;
  monthlyBudget: number;
  profileName: string;
  theme: ThemeMode;
}

export function loadInitialState(): PersistedState {
  const isInitialized = window.localStorage.getItem(STORAGE_KEYS.INITIALIZED) === 'true';
  const storedTheme = window.localStorage.getItem(STORAGE_KEYS.THEME) as ThemeMode | null;
  const theme: ThemeMode = storedTheme === 'light' ? 'light' : 'dark';

  if (!isInitialized) {
    const sampleTransactions = createSampleTransactions();
    const sampleGoal = createSampleGoal();
    const profileName = 'Kabir';

    window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    safeWriteJSON(STORAGE_KEYS.TRANSACTIONS, sampleTransactions);
    safeWriteJSON(STORAGE_KEYS.GOAL, sampleGoal);
    window.localStorage.setItem(STORAGE_KEYS.MONTHLY_BUDGET, String(DEFAULT_MONTHLY_BUDGET));
    window.localStorage.setItem(STORAGE_KEYS.PROFILE_NAME, profileName);
    window.localStorage.setItem(STORAGE_KEYS.THEME, theme);

    return {
      transactions: sampleTransactions,
      goal: sampleGoal,
      monthlyBudget: DEFAULT_MONTHLY_BUDGET,
      profileName,
      theme,
    };
  }

  const transactions = safeReadJSON<Transaction[]>(STORAGE_KEYS.TRANSACTIONS) ?? [];
  const goal = safeReadJSON<SavingsGoal>(STORAGE_KEYS.GOAL) ?? createSampleGoal();
  const rawBudget = Number(window.localStorage.getItem(STORAGE_KEYS.MONTHLY_BUDGET));
  const monthlyBudget =
    Number.isFinite(rawBudget) && rawBudget > 0 ? rawBudget : DEFAULT_MONTHLY_BUDGET;
  const profileName = window.localStorage.getItem(STORAGE_KEYS.PROFILE_NAME) ?? 'Kabir';

  return {
    transactions,
    goal,
    monthlyBudget,
    profileName,
    theme,
  };
}

export function saveTransactions(transactions: Transaction[]): void {
  safeWriteJSON(STORAGE_KEYS.TRANSACTIONS, transactions);
}

export function saveGoal(goal: SavingsGoal): void {
  safeWriteJSON(STORAGE_KEYS.GOAL, goal);
}

export function saveMonthlyBudget(budget: number): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.MONTHLY_BUDGET, String(budget));
  } catch {
    // Ignore
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch {
    // Ignore
  }
}

export function saveProfileName(name: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.PROFILE_NAME, name);
  } catch {
    // Ignore
  }
}
