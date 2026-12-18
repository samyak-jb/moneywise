export type TransactionType = 'in' | 'out';

export const CATEGORIES = [
  'Pocket Money',
  'Food & Snacks',
  'Travel',
  'Books',
  'Entertainment',
  'Other',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD local date
  type: TransactionType;
  category: Category;
  amount: number;
  note: string;
  createdAt: number;
}

export interface SavingsGoal {
  title: string;
  targetAmount: number;
  targetDate: string; // YYYY-MM-DD
}

export type DateRangePreset = 'all' | 'week' | 'month' | 'custom';

export interface TransactionFilters {
  search: string;
  category: Category | 'All';
  type: TransactionType | 'all';
  datePreset: DateRangePreset;
  customStart: string;
  customEnd: string;
}

export type AppTab = 'dashboard' | 'history' | 'goal' | 'coach';

export type ThemeMode = 'light' | 'dark';

export interface CategoryBreakdownItem {
  category: Category;
  amount: number;
  percentage: number;
  count: number;
  color: string;
}

export interface SmartAlertItem {
  id: string;
  kind: 'goal' | 'category' | 'streak';
  tone: 'indigo' | 'emerald' | 'coral' | 'amber';
  title: string;
  message: string;
  detail?: string;
}

export interface MilestoneBadge {
  id: 'first-entry' | 'quarter-goal' | 'halfway-goal' | 'budget-boss' | 'goal-crusher';
  title: string;
  description: string;
  unlocked: boolean;
  progressLabel: string;
}

export interface CoachInsight {
  id: string;
  title: string;
  message: string;
  metricLabel?: string;
}

