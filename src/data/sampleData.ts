import { Category, SavingsGoal, Transaction } from '../types/finance';
import { getLocalTodayISO, offsetLocalDaysISO } from '../utils/formatters';

export const CATEGORY_COLORS: Record<Category, string> = {
  'Pocket Money': '#4EBA8D',
  'Food & Snacks': '#E05A5A',
  'Travel': '#7BA4C7',
  'Books': '#A5B4FC',
  'Entertainment': '#C99D5A',
  'Other': '#8E929B',
};

export function getNextJanuary31ISO(todayISO: string): string {
  const [year, month, day] = todayISO.split('-').map(Number);
  const targetYear = month === 1 && day <= 31 ? year : year + 1;
  return `${targetYear}-01-31`;
}

export function createSampleGoal(): SavingsGoal {
  const today = getLocalTodayISO();
  return {
    title: 'Headphones',
    targetAmount: 2000,
    targetDate: getNextJanuary31ISO(today),
  };
}

export function createSampleTransactions(): Transaction[] {
  const today = getLocalTodayISO();
  const baseTs = Date.now();

  const entries: Array<Omit<Transaction, 'id' | 'createdAt'> & { offset: number }> = [
    {
      offset: 0,
      date: today,
      type: 'out',
      category: 'Food & Snacks',
      amount: 150,
      note: 'College canteen lunch & chai',
    },
    {
      offset: -1,
      date: offsetLocalDaysISO(today, -1),
      type: 'out',
      category: 'Travel',
      amount: 80,
      note: 'Metro card recharge top up',
    },
    {
      offset: -2,
      date: offsetLocalDaysISO(today, -2),
      type: 'out',
      category: 'Entertainment',
      amount: 220,
      note: 'Weekend movie matinee with friends',
    },
    {
      offset: -4,
      date: offsetLocalDaysISO(today, -4),
      type: 'out',
      category: 'Books',
      amount: 350,
      note: 'Semester exam question bank',
    },
    {
      offset: -5,
      date: offsetLocalDaysISO(today, -5),
      type: 'in',
      category: 'Pocket Money',
      amount: 1000,
      note: 'Mid month pocket money from Dad',
    },
    {
      offset: -6,
      date: offsetLocalDaysISO(today, -6),
      type: 'out',
      category: 'Food & Snacks',
      amount: 260,
      note: 'Evening momos & cold coffee',
    },
    {
      offset: -9,
      date: offsetLocalDaysISO(today, -9),
      type: 'out',
      category: 'Travel',
      amount: 120,
      note: 'Auto fare to coaching & library',
    },
    {
      offset: -12,
      date: offsetLocalDaysISO(today, -12),
      type: 'out',
      category: 'Food & Snacks',
      amount: 220,
      note: 'Hostel group study snacks',
    },
    {
      offset: -15,
      date: offsetLocalDaysISO(today, -15),
      type: 'in',
      category: 'Pocket Money',
      amount: 1500,
      note: 'Monthly pocket money allowance',
    },
  ];

  return entries.map((entry, idx) => ({
    id: `sample_${idx + 1}_${entry.date}`,
    date: entry.date,
    type: entry.type,
    category: entry.category,
    amount: entry.amount,
    note: entry.note,
    createdAt: baseTs - idx * 60_000,
  }));
}
