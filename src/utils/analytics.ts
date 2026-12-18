import { CATEGORY_COLORS } from '../data/sampleData';
import {
  CATEGORIES,
  Category,
  CategoryBreakdownItem,
  CoachInsight,
  MilestoneBadge,
  SavingsGoal,
  SmartAlertItem,
  Transaction,
  TransactionFilters,
} from '../types/finance';
import {
  daysBetweenISO,
  formatDisplayDate,
  formatINR,
  getLocalTodayISO,
  isValidCalendarDate,
  offsetLocalDaysISO,
} from './formatters';

export interface SummaryMetrics {
  totalReceived: number;
  totalSpent: number;
  currentBalance: number;
  inCount: number;
  outCount: number;
}

export function sortTransactionsNewestFirst(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.createdAt - a.createdAt;
  });
}

export function computeSummaryMetrics(transactions: Transaction[]): SummaryMetrics {
  let totalReceived = 0;
  let totalSpent = 0;
  let inCount = 0;
  let outCount = 0;

  for (const tx of transactions) {
    if (tx.type === 'in') {
      totalReceived += tx.amount;
      inCount += 1;
    } else {
      totalSpent += tx.amount;
      outCount += 1;
    }
  }

  return {
    totalReceived,
    totalSpent,
    currentBalance: totalReceived - totalSpent,
    inCount,
    outCount,
  };
}

export function computeSpendingByCategory(transactions: Transaction[]): CategoryBreakdownItem[] {
  const expenses = transactions.filter((t) => t.type === 'out');
  const totalSpent = expenses.reduce((sum, t) => sum + t.amount, 0);

  if (totalSpent <= 0) {
    return [];
  }

  const map = new Map<Category, { amount: number; count: number }>();
  for (const cat of CATEGORIES) {
    map.set(cat, { amount: 0, count: 0 });
  }

  for (const tx of expenses) {
    const current = map.get(tx.category) ?? { amount: 0, count: 0 };
    map.set(tx.category, {
      amount: current.amount + tx.amount,
      count: current.count + 1,
    });
  }

  const items: CategoryBreakdownItem[] = [];
  for (const [category, stats] of map.entries()) {
    if (stats.amount > 0) {
      items.push({
        category,
        amount: stats.amount,
        percentage: Math.round((stats.amount / totalSpent) * 100),
        count: stats.count,
        color: CATEGORY_COLORS[category],
      });
    }
  }

  return items.sort((a, b) => b.amount - a.amount);
}

export function filterTransactions(
  transactions: Transaction[],
  filters: TransactionFilters
): Transaction[] {
  const today = getLocalTodayISO();
  // Strictly last 7 days including today and the 6 days before it
  const weekStart = offsetLocalDaysISO(today, -6);
  const currentMonthPrefix = today.slice(0, 7); // YYYY-MM

  const query = filters.search.trim().toLowerCase();

  return sortTransactionsNewestFirst(transactions).filter((tx) => {
    if (filters.type !== 'all' && tx.type !== filters.type) {
      return false;
    }

    if (filters.category !== 'All' && tx.category !== filters.category) {
      return false;
    }

    if (filters.datePreset === 'week') {
      if (tx.date < weekStart || tx.date > today) {
        return false;
      }
    } else if (filters.datePreset === 'month') {
      if (!tx.date.startsWith(currentMonthPrefix)) {
        return false;
      }
    } else if (filters.datePreset === 'custom') {
      if (isValidCalendarDate(filters.customStart) && tx.date < filters.customStart) {
        return false;
      }
      if (isValidCalendarDate(filters.customEnd) && tx.date > filters.customEnd) {
        return false;
      }
    }

    if (query) {
      const matchNote = tx.note.toLowerCase().includes(query);
      const matchCat = tx.category.toLowerCase().includes(query);
      if (!matchNote && !matchCat) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Computes consecutive active tracking days ending today or yesterday,
 * plus recent 7-day activity count for accurate streak nudges.
 */
export function computeActivityStats(transactions: Transaction[]): {
  streakDays: number;
  daysSinceLastEntry: number | null;
  last7DaysCount: number;
  lastEntryDate: string | null;
} {
  if (transactions.length === 0) {
    return {
      streakDays: 0,
      daysSinceLastEntry: null,
      last7DaysCount: 0,
      lastEntryDate: null,
    };
  }

  const today = getLocalTodayISO();
  const weekStart = offsetLocalDaysISO(today, -6);
  const uniqueDates = new Set<string>();
  let last7DaysCount = 0;
  let latestDate = transactions[0].date;

  for (const tx of transactions) {
    uniqueDates.add(tx.date);
    if (tx.date >= weekStart && tx.date <= today) {
      last7DaysCount += 1;
    }
    if (tx.date > latestDate) {
      latestDate = tx.date;
    }
  }

  const daysSinceLastEntry = daysBetweenISO(latestDate, today);

  // Streak starts from today if logged today, else yesterday if logged yesterday
  let streakDays = 0;
  let cursor = uniqueDates.has(today)
    ? today
    : uniqueDates.has(offsetLocalDaysISO(today, -1))
      ? offsetLocalDaysISO(today, -1)
      : '';

  while (cursor && uniqueDates.has(cursor)) {
    streakDays += 1;
    cursor = offsetLocalDaysISO(cursor, -1);
  }

  return {
    streakDays,
    daysSinceLastEntry,
    last7DaysCount,
    lastEntryDate: latestDate,
  };
}

export function computeSmartAlerts(
  transactions: Transaction[],
  goal: SavingsGoal
): SmartAlertItem[] {
  const today = getLocalTodayISO();
  const summary = computeSummaryMetrics(transactions);
  const breakdown = computeSpendingByCategory(transactions);
  const activity = computeActivityStats(transactions);
  const alerts: SmartAlertItem[] = [];

  // 1. Date-based Goal Alert
  const remaining = Math.max(0, goal.targetAmount - summary.currentBalance);
  const daysLeft = isValidCalendarDate(goal.targetDate)
    ? daysBetweenISO(today, goal.targetDate)
    : 0;

  if (summary.currentBalance >= goal.targetAmount) {
    const surplus = summary.currentBalance - goal.targetAmount;
    alerts.push({
      id: 'goal-pace',
      kind: 'goal',
      tone: 'emerald',
      title: `${goal.title} goal reached`,
      message: `You've saved ${formatINR(summary.currentBalance)} against your ${formatINR(goal.targetAmount)} goal${surplus > 0 ? ` (${formatINR(surplus)} extra buffer)` : ''}.`,
      detail: `Target date: ${formatDisplayDate(goal.targetDate)}`,
    });
  } else if (daysLeft < 0) {
    const overdueDays = Math.abs(daysLeft);
    alerts.push({
      id: 'goal-pace',
      kind: 'goal',
      tone: 'amber',
      title: 'Goal target date passed',
      message: `Your ${formatINR(goal.targetAmount)} ${goal.title} deadline passed ${overdueDays} ${overdueDays === 1 ? 'day' : 'days'} ago. You still need ${formatINR(remaining)}.`,
      detail: 'Update your target date or add pocket money to get back on track.',
    });
  } else if (daysLeft === 0) {
    alerts.push({
      id: 'goal-pace',
      kind: 'goal',
      tone: 'coral',
      title: 'Goal deadline is today',
      message: `Save ${formatINR(remaining)} today to hit your ${formatINR(goal.targetAmount)} ${goal.title} target on time.`,
      detail: `Current balance: ${formatINR(summary.currentBalance)}`,
    });
  } else {
    const dailySave = Math.ceil(remaining / daysLeft);
    alerts.push({
      id: 'goal-pace',
      kind: 'goal',
      tone: 'indigo',
      title: 'Daily savings pace',
      message: `Save ${formatINR(dailySave)} a day to reach your goal in ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}.`,
      detail: `${formatINR(remaining)} left for ${goal.title} by ${formatDisplayDate(goal.targetDate)}`,
    });
  }

  // 2. Category Share Alert
  if (breakdown.length > 0) {
    const top = breakdown[0];
    alerts.push({
      id: 'category-share',
      kind: 'category',
      tone: top.percentage >= 45 ? 'coral' : 'amber',
      title: 'Top spending category',
      message: `${top.category} ${top.category === 'Food & Snacks' || top.category === 'Books' ? 'are' : 'is'} ${top.percentage}% of your spending (${formatINR(top.amount)}).`,
      detail: `Across ${top.count} ${top.count === 1 ? 'expense' : 'expenses'} out of ${formatINR(summary.totalSpent)} total spent`,
    });
  } else {
    alerts.push({
      id: 'category-share',
      kind: 'category',
      tone: 'indigo',
      title: 'Spending breakdown ready',
      message: 'No expenses logged yet. Add a Money Out entry to see which category leads your spending.',
      detail: 'Categories tracked: Food & Snacks, Travel, Books, Entertainment, Other',
    });
  }

  // 3. Activity / Streak Nudge
  if (activity.lastEntryDate === null) {
    alerts.push({
      id: 'activity-streak',
      kind: 'streak',
      tone: 'indigo',
      title: 'Start your tracking habit',
      message: 'Log your first pocket money or canteen expense today to start a daily streak.',
      detail: 'Students who log daily save noticeably more toward their goals.',
    });
  } else if (activity.streakDays >= 2) {
    alerts.push({
      id: 'activity-streak',
      kind: 'streak',
      tone: 'emerald',
      title: `${activity.streakDays} day tracking streak`,
      message: `${activity.last7DaysCount} ${activity.last7DaysCount === 1 ? 'entry' : 'entries'} logged in the last 7 days. Your ledger is up to date.`,
      detail: `Latest entry: ${formatDisplayDate(activity.lastEntryDate)}`,
    });
  } else if (activity.daysSinceLastEntry !== null && activity.daysSinceLastEntry <= 1) {
    alerts.push({
      id: 'activity-streak',
      kind: 'streak',
      tone: 'emerald',
      title: 'Active tracker this week',
      message: `You logged an entry ${activity.daysSinceLastEntry === 0 ? 'today' : 'yesterday'} (${activity.last7DaysCount} in the last 7 days). Log again tomorrow to build a streak.`,
      detail: `Latest entry: ${formatDisplayDate(activity.lastEntryDate)}`,
    });
  } else if (activity.daysSinceLastEntry !== null && activity.daysSinceLastEntry > 1) {
    alerts.push({
      id: 'activity-streak',
      kind: 'streak',
      tone: 'amber',
      title: 'Time for a quick check in',
      message: `Your last entry was ${activity.daysSinceLastEntry} days ago (${formatDisplayDate(activity.lastEntryDate)}). Log recent snacks or travel fares to keep your balance accurate.`,
      detail: `${activity.last7DaysCount} ${activity.last7DaysCount === 1 ? 'entry' : 'entries'} in the last 7 days`,
    });
  } else {
    alerts.push({
      id: 'activity-streak',
      kind: 'streak',
      tone: 'indigo',
      title: 'Recent activity',
      message: `${activity.last7DaysCount} ${activity.last7DaysCount === 1 ? 'entry' : 'entries'} recorded in the last 7 days.`,
      detail: `Latest entry: ${formatDisplayDate(activity.lastEntryDate)}`,
    });
  }

  return alerts;
}

export function computeMonthlySpending(transactions: Transaction[]): {
  spentThisMonth: number;
  receivedThisMonth: number;
  expenseCountThisMonth: number;
  daysRemainingInMonth: number;
} {
  const today = getLocalTodayISO();
  const currentMonthPrefix = today.slice(0, 7);
  const [y, m, d] = today.split('-').map(Number);
  const totalDaysInMonth = new Date(y, m, 0).getDate();
  const daysRemainingInMonth = Math.max(1, totalDaysInMonth - d + 1);

  let spentThisMonth = 0;
  let receivedThisMonth = 0;
  let expenseCountThisMonth = 0;

  for (const tx of transactions) {
    if (tx.date.startsWith(currentMonthPrefix)) {
      if (tx.type === 'out') {
        spentThisMonth += tx.amount;
        expenseCountThisMonth += 1;
      } else {
        receivedThisMonth += tx.amount;
      }
    }
  }

  return {
    spentThisMonth,
    receivedThisMonth,
    expenseCountThisMonth,
    daysRemainingInMonth,
  };
}

/**
 * Counts consecutive calendar days with ₹0 expenses ending today,
 * plus the longest ₹0-expense streak across the user's recorded timeline.
 */
export function computeNoSpendStreak(transactions: Transaction[]): {
  currentNoSpendDays: number;
  bestNoSpendDays: number;
  spentToday: number;
} {
  if (transactions.length === 0) {
    return {
      currentNoSpendDays: 0,
      bestNoSpendDays: 0,
      spentToday: 0,
    };
  }

  const today = getLocalTodayISO();
  const expenseDates = new Set<string>();
  let spentToday = 0;
  let earliestDate = today;

  for (const tx of transactions) {
    if (tx.date < earliestDate) {
      earliestDate = tx.date;
    }
    if (tx.type === 'out' && tx.amount > 0) {
      expenseDates.add(tx.date);
      if (tx.date === today) {
        spentToday += tx.amount;
      }
    }
  }

  // Current consecutive ₹0-expense days up to today (bounded by earliestDate)
  let currentNoSpendDays = 0;
  let cursor = today;
  while (cursor >= earliestDate && !expenseDates.has(cursor)) {
    currentNoSpendDays += 1;
    cursor = offsetLocalDaysISO(cursor, -1);
  }

  // Best no-spend streak across recorded history up to today
  let bestNoSpendDays = 0;
  let running = 0;
  let scan = earliestDate;
  while (scan <= today) {
    if (expenseDates.has(scan)) {
      running = 0;
    } else {
      running += 1;
      if (running > bestNoSpendDays) {
        bestNoSpendDays = running;
      }
    }
    scan = offsetLocalDaysISO(scan, 1);
  }

  return {
    currentNoSpendDays,
    bestNoSpendDays,
    spentToday,
  };
}

export function computeMilestoneBadges(
  transactions: Transaction[],
  goal: SavingsGoal,
  monthlyBudget: number
): MilestoneBadge[] {
  const summary = computeSummaryMetrics(transactions);
  const { spentThisMonth, expenseCountThisMonth } = computeMonthlySpending(transactions);
  const safeBalance = Math.max(0, summary.currentBalance);
  const target = Math.max(1, goal.targetAmount);

  const quarterAmount = Math.round(target * 0.25);
  const halfAmount = Math.round(target * 0.5);

  const firstUnlocked = transactions.length >= 1;
  const quarterUnlocked = safeBalance >= quarterAmount;
  const halfUnlocked = safeBalance >= halfAmount;
  const budgetBossUnlocked =
    expenseCountThisMonth >= 1 && monthlyBudget > 0 && spentThisMonth <= monthlyBudget;
  const crusherUnlocked = safeBalance >= target;

  return [
    {
      id: 'first-entry',
      title: 'First Entry',
      description: 'Log your first pocket money or expense.',
      unlocked: firstUnlocked,
      progressLabel: firstUnlocked ? 'Unlocked' : 'Log 1 entry',
    },
    {
      id: 'quarter-goal',
      title: '25% to Goal',
      description: `Reach ${formatINR(quarterAmount)} toward ${goal.title}.`,
      unlocked: quarterUnlocked,
      progressLabel: quarterUnlocked
        ? 'Unlocked'
        : `${formatINR(Math.max(0, quarterAmount - safeBalance))} left`,
    },
    {
      id: 'halfway-goal',
      title: 'Halfway There',
      description: `Save ${formatINR(halfAmount)} (50% of your goal).`,
      unlocked: halfUnlocked,
      progressLabel: halfUnlocked
        ? 'Unlocked'
        : `${formatINR(Math.max(0, halfAmount - safeBalance))} left`,
    },
    {
      id: 'budget-boss',
      title: 'Budget Boss',
      description: `Keep monthly spending within ${formatINR(monthlyBudget)}.`,
      unlocked: budgetBossUnlocked,
      progressLabel:
        expenseCountThisMonth === 0
          ? 'Log a monthly expense'
          : budgetBossUnlocked
            ? 'Unlocked'
            : `${formatINR(spentThisMonth - monthlyBudget)} over cap`,
    },
    {
      id: 'goal-crusher',
      title: 'Goal Crusher',
      description: `Hit 100% of your ${formatINR(target)} target.`,
      unlocked: crusherUnlocked,
      progressLabel: crusherUnlocked
        ? 'Unlocked'
        : `${formatINR(Math.max(0, target - safeBalance))} left`,
    },
  ];
}

export function computeLocalCoachInsights(
  transactions: Transaction[],
  goal: SavingsGoal,
  monthlyBudget: number
): CoachInsight[] {
  const today = getLocalTodayISO();
  const summary = computeSummaryMetrics(transactions);
  const breakdown = computeSpendingByCategory(transactions);
  const { spentThisMonth, daysRemainingInMonth } = computeMonthlySpending(transactions);
  const insights: CoachInsight[] = [];

  // 1. Top expense 20% cut -> ₹ saved & days earlier toward goal
  if (breakdown.length > 0) {
    const top = breakdown[0];
    const saved20 = Math.max(1, Math.round(top.amount * 0.2));
    const remaining = Math.max(0, goal.targetAmount - summary.currentBalance);
    const daysLeft = isValidCalendarDate(goal.targetDate)
      ? daysBetweenISO(today, goal.targetDate)
      : 0;

    if (remaining === 0) {
      insights.push({
        id: 'top-cut',
        title: 'Extra Buffer Opportunity',
        message: `Cutting ${top.category} by 20% frees up ${formatINR(saved20)} on top of your completed ${goal.title} goal.`,
        metricLabel: `20% of ${formatINR(top.amount)}`,
      });
    } else if (daysLeft > 0) {
      const dailyRequired = remaining / daysLeft;
      const daysEarlier = Math.max(1, Math.round(saved20 / Math.max(1, dailyRequired)));
      insights.push({
        id: 'top-cut',
        title: 'Trim Top Category',
        message: `Cutting your top expense (${top.category}) by 20% saves ${formatINR(saved20)} and helps you reach your goal ${daysEarlier} ${daysEarlier === 1 ? 'day' : 'days'} earlier.`,
        metricLabel: `${formatINR(saved20)} saved · ${daysEarlier}d faster`,
      });
    } else {
      insights.push({
        id: 'top-cut',
        title: 'Trim Top Category',
        message: `Cutting ${top.category} by 20% immediately saves ${formatINR(saved20)} toward the ${formatINR(remaining)} remaining for ${goal.title}.`,
        metricLabel: `${formatINR(saved20)} potential gain`,
      });
    }
  } else {
    insights.push({
      id: 'top-cut',
      title: 'Expense Impact Preview',
      message: 'Once you log expenses, your coach calculates exactly how trimming your top category speeds up your goal date.',
    });
  }

  // 2. Monthly Budget Pacing Insight
  const budgetLeft = monthlyBudget - spentThisMonth;
  if (budgetLeft >= 0) {
    const safeDailySpend = Math.floor(budgetLeft / daysRemainingInMonth);
    insights.push({
      id: 'budget-pace',
      title: 'Monthly Cap Pacing',
      message: `You have ${formatINR(budgetLeft)} left in your ${formatINR(monthlyBudget)} monthly cap, about ${formatINR(safeDailySpend)} per day for the remaining ${daysRemainingInMonth} ${daysRemainingInMonth === 1 ? 'day' : 'days'} this month.`,
      metricLabel: `${Math.round((spentThisMonth / Math.max(1, monthlyBudget)) * 100)}% used`,
    });
  } else {
    const overBy = Math.abs(budgetLeft);
    insights.push({
      id: 'budget-pace',
      title: 'Monthly Cap Exceeded',
      message: `You are ${formatINR(overBy)} above your ${formatINR(monthlyBudget)} monthly cap. Try 2 to 3 zero spend days to protect your ${goal.title} savings.`,
      metricLabel: `${formatINR(overBy)} over`,
    });
  }

  // 3. Savings Retention Insight
  if (summary.totalReceived > 0) {
    const retainedPct = Math.round(
      (Math.max(0, summary.currentBalance) / summary.totalReceived) * 100
    );
    const avgExpense =
      summary.outCount > 0 ? Math.round(summary.totalSpent / summary.outCount) : 0;
    insights.push({
      id: 'retention',
      title: 'Pocket Money Retention',
      message:
        avgExpense > 0
          ? `You've kept ${retainedPct}% of your ${formatINR(summary.totalReceived)} pocket money. Skipping just one average spend (${formatINR(avgExpense)}) boosts your balance immediately.`
          : `You've saved 100% of your ${formatINR(summary.totalReceived)} pocket money so far.`,
      metricLabel: `${retainedPct}% retained`,
    });
  } else {
    insights.push({
      id: 'retention',
      title: 'Pocket Money Retention',
      message: 'Add your monthly allowance or pocket money to see what percentage you retain after daily expenses.',
    });
  }

  return insights;
}
