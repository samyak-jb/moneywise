import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Flame,
  Lightbulb,
  Lock,
  Pencil,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import {
  MilestoneBadge,
  SavingsGoal,
  SmartAlertItem,
  Transaction,
} from '../types/finance';
import {
  computeActivityStats,
  computeLocalCoachInsights,
  computeMilestoneBadges,
  computeMonthlySpending,
  computeNoSpendStreak,
} from '../utils/analytics';
import { formatINR } from '../utils/formatters';
import { AnimatedCurrency, AnimatedPercent } from './AnimatedNumber';
import { SmartAlertsSection } from './SmartAlertsSection';

interface CoachViewProps {
  transactions: Transaction[];
  goal: SavingsGoal;
  monthlyBudget: number;
  smartAlerts: SmartAlertItem[];
  onUpdateMonthlyBudget: (nextBudget: number) => void;
  onEditGoal: () => void;
  onAddEntry: () => void;
}

function BadgeIcon({
  id,
  unlocked,
}: {
  id: MilestoneBadge['id'];
  unlocked: boolean;
}) {
  const cls = `w-4.5 h-4.5 ${
    unlocked
      ? 'text-[#434F9C] dark:text-[#A5B4FC]'
      : 'text-[#8E929B]'
  }`;

  if (id === 'first-entry') return <Sparkles className={cls} strokeWidth={1.5} />;
  if (id === 'quarter-goal') return <TrendingUp className={cls} strokeWidth={1.5} />;
  if (id === 'halfway-goal') return <Award className={cls} strokeWidth={1.5} />;
  if (id === 'budget-boss') return <ShieldCheck className={cls} strokeWidth={1.5} />;
  return <Trophy className={cls} strokeWidth={1.5} />;
}

export function CoachView({
  transactions,
  goal,
  monthlyBudget,
  smartAlerts,
  onUpdateMonthlyBudget,
  onEditGoal,
  onAddEntry,
}: CoachViewProps) {
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState(String(monthlyBudget));
  const [budgetError, setBudgetError] = useState<string | null>(null);

  const { spentThisMonth, daysRemainingInMonth } = computeMonthlySpending(transactions);
  const noSpend = computeNoSpendStreak(transactions);
  const badges = computeMilestoneBadges(transactions, goal, monthlyBudget);
  const insights = computeLocalCoachInsights(transactions, goal, monthlyBudget);
  const activity = computeActivityStats(transactions);

  const budgetPctRaw = monthlyBudget > 0 ? (spentThisMonth / monthlyBudget) * 100 : 0;
  const budgetPct = Math.round(budgetPctRaw);
  const budgetBarScale = Math.min(100, Math.max(0, budgetPct)) / 100;

  let budgetBarColor = 'bg-[#4EBA8D]';
  let budgetStatusText = 'WITHIN CAP';
  let budgetStatusClass = 'text-[#25855A] dark:text-[#4EBA8D]';

  if (budgetPct >= 100) {
    budgetBarColor = 'bg-[#E05A5A]';
    budgetStatusText = 'OVER CAP';
    budgetStatusClass = 'text-[#B83B3B] dark:text-[#E05A5A]';
  } else if (budgetPct >= 75) {
    budgetBarColor = 'bg-[#C99D5A]';
    budgetStatusText = 'APPROACHING CAP';
    budgetStatusClass = 'text-[#8F682B] dark:text-[#C99D5A]';
  }

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const startEditingBudget = () => {
    setBudgetInput(String(monthlyBudget));
    setBudgetError(null);
    setEditingBudget(true);
  };

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = budgetInput.trim();
    const parsed = Number(trimmed);

    if (!trimmed) {
      setBudgetError('Monthly cap is required.');
      return;
    }
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setBudgetError('Enter an amount greater than ₹0.');
      return;
    }
    if (parsed > 10_000_000) {
      setBudgetError('Amount cannot exceed ₹1,00,00,000.');
      return;
    }

    onUpdateMonthlyBudget(Math.round(parsed));
    setBudgetError(null);
    setEditingBudget(false);
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Monthly Spending Budget + Zero Spend Streak */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Monthly Spending Budget Card */}
        <section
          aria-label="Monthly spending budget"
          className="tactile-card lg:col-span-7 rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="micro-label text-[#62666F] dark:text-[#8E929B]">
                  Monthly Spend Limit
                </span>
                <h2 className="mt-1 text-lg font-semibold text-[#14161A] dark:text-[#F4F4F5] font-display">
                  Spending Budget
                </h2>
              </div>

              {!editingBudget && (
                <button
                  type="button"
                  onClick={startEditingBudget}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono rounded-xl border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04] text-[#14161A] dark:text-[#E2E8F0] hover:border-black/20 dark:hover:border-white/20 active:scale-[0.98] transition-[transform,border-color,background-color] duration-200 whitespace-nowrap shrink-0 min-h-9"
                >
                  <Pencil className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>EDIT CAP</span>
                </button>
              )}
            </div>

            {editingBudget ? (
              <form onSubmit={handleSaveBudget} noValidate className="mt-4 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-40">
                    <span
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-mono font-semibold text-[#62666F] dark:text-[#8E929B]"
                      aria-hidden="true"
                    >
                      ₹
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      aria-label="Monthly spending cap in rupees"
                      value={budgetInput}
                      onChange={(e) => {
                        setBudgetInput(e.target.value);
                        if (budgetError) setBudgetError(null);
                      }}
                      className={`w-full min-h-11 pl-8 pr-3 rounded-xl border text-sm font-mono font-semibold tabular-nums bg-white/80 dark:bg-[#090A0C]/70 text-[#14161A] dark:text-[#F4F4F5] focus:outline-none focus:ring-2 ${
                        budgetError
                          ? 'border-[#E05A5A] focus:ring-[#E05A5A]/30'
                          : 'border-black/10 dark:border-white/10 focus:border-[#A5B4FC] focus:ring-[#A5B4FC]/20'
                      }`}
                    />
                  </div>
                  <button
                    type="submit"
                    className="min-h-11 px-3.5 py-2 rounded-xl bg-[#14161A] text-[#F4F4F5] dark:bg-[#E2E8F0] dark:text-[#090A0C] text-xs font-mono uppercase tracking-[0.08em] font-semibold hover:opacity-90 active:scale-[0.98]"
                  >
                    Save Cap
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBudget(false);
                      setBudgetError(null);
                    }}
                    className="min-h-11 px-3 py-2 rounded-xl border border-black/10 dark:border-white/10 text-xs font-mono uppercase tracking-[0.08em] text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5]"
                  >
                    Cancel
                  </button>
                </div>
                {budgetError && (
                  <p
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-medium text-[#B83B3B] dark:text-[#E05A5A]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span>{budgetError}</span>
                  </p>
                )}
              </form>
            ) : (
              <>
                <div className="mt-6 flex items-baseline justify-between gap-3">
                  <div>
                    <span className="text-2xl font-semibold text-[#14161A] dark:text-[#F4F4F5]">
                      <AnimatedCurrency value={spentThisMonth} />
                    </span>
                    <span className="text-xs font-mono text-[#62666F] dark:text-[#8E929B] ml-2 tabular-nums">
                      / {formatINR(monthlyBudget)}
                    </span>
                  </div>
                  <span className={`text-xs font-mono font-semibold ${budgetStatusClass}`}>
                    <AnimatedPercent value={budgetPct} /> · {budgetStatusText}
                  </span>
                </div>

                {/* Progress Bar with scanline shimmer */}
                <div
                  className="mt-3 h-3 w-full rounded-full bg-black/[0.06] dark:bg-white/[0.07] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden relative"
                  role="progressbar"
                  aria-valuenow={Math.min(100, Math.max(0, budgetPct))}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Monthly spending budget usage"
                >
                  <motion.div
                    initial={false}
                    animate={{ scaleX: budgetBarScale }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className={`h-full w-full rounded-full origin-left relative overflow-hidden ${budgetBarColor}`}
                  >
                    {budgetBarScale > 0 && (
                      <div
                        aria-hidden="true"
                        className="scanline-shimmer absolute inset-y-0 w-1/3 bg-white/35 blur-[1px]"
                      />
                    )}
                  </motion.div>
                </div>
              </>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#62666F] dark:text-[#8E929B] tabular-nums">
            <span>
              {monthlyBudget - spentThisMonth >= 0
                ? `${formatINR(monthlyBudget - spentThisMonth)} REMAINING`
                : `${formatINR(spentThisMonth - monthlyBudget)} OVER CAP`}
            </span>
            <span>
              {daysRemainingInMonth} {daysRemainingInMonth === 1 ? 'DAY' : 'DAYS'} LEFT IN MONTH
            </span>
          </div>
        </section>

        {/* Zero Spend Streak Card */}
        <section
          aria-label="Zero spend streak"
          className="tactile-card lg:col-span-5 rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="micro-label text-[#62666F] dark:text-[#8E929B]">
                Discipline Counter
              </span>
              <h2 className="mt-1 text-lg font-semibold text-[#14161A] dark:text-[#F4F4F5] font-display">
                Zero Spend Streak
              </h2>
            </div>

            {/* Monochrome / Brass Flame Badge */}
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-semibold tabular-nums shrink-0 ${
                noSpend.currentNoSpendDays > 0
                  ? 'border-[#C99D5A]/35 bg-[#C99D5A]/10 text-[#8F682B] dark:text-[#C99D5A]'
                  : 'border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04] text-[#62666F] dark:text-[#8E929B]'
              }`}
            >
              <Flame className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              <span>
                {noSpend.currentNoSpendDays}{' '}
                {noSpend.currentNoSpendDays === 1 ? 'DAY' : 'DAYS'}
              </span>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-3xl font-semibold text-[#14161A] dark:text-[#F4F4F5] font-mono tabular-nums">
              {noSpend.currentNoSpendDays}{' '}
              <span className="text-sm font-normal text-[#62666F] dark:text-[#8E929B]">
                {noSpend.currentNoSpendDays === 1 ? 'day' : 'days'} at ₹0 spend
              </span>
            </p>
            <p className="mt-2 text-xs text-[#62666F] dark:text-[#8E929B] leading-relaxed">
              {transactions.length === 0
                ? 'Log your entries to start tracking zero spend days.'
                : noSpend.currentNoSpendDays > 0
                  ? 'Zero expenses logged today. Keep your streak active.'
                  : `You spent ${formatINR(noSpend.spentToday)} today. Skip discretionary spends tomorrow to start a new streak.`}
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2 text-xs font-mono text-[#62666F] dark:text-[#8E929B] tabular-nums">
            <span>BEST STREAK: {noSpend.bestNoSpendDays}D</span>
            <span>LOG STREAK: {activity.streakDays}D</span>
          </div>
        </section>
      </div>

      {/* Row 2: Local Smart Money Coach */}
      <section
        aria-label="Local smart money coach"
        className="tactile-card rounded-2xl overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center gap-3">
          <span
            className="w-8 h-8 rounded-lg border border-[#A5B4FC]/30 bg-[#A5B4FC]/10 text-[#434F9C] dark:text-[#A5B4FC] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Lightbulb className="w-4 h-4" strokeWidth={1.5} />
          </span>
          <div>
            <span className="micro-label text-[#62666F] dark:text-[#8E929B]">
              Local Telemetry Engine
            </span>
            <h2 className="text-base font-semibold text-[#14161A] dark:text-[#F4F4F5] font-display">
              Smart Money Coach
            </h2>
          </div>
        </div>

        <div className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
          {insights.map((insight) => (
            <div
              key={insight.id}
              className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <h3 className="micro-label text-[#434F9C] dark:text-[#A5B4FC]">
                  {insight.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#14161A] dark:text-[#F4F4F5] leading-relaxed">
                  {insight.message}
                </p>
              </div>
              {insight.metricLabel && (
                <span className="text-xs font-mono font-semibold text-[#62666F] dark:text-[#8E929B] tabular-nums whitespace-nowrap shrink-0">
                  {insight.metricLabel}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Row 3: Savings Milestone Badges */}
      <section
        aria-label="Savings milestone badges"
        className="tactile-card rounded-2xl p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <span className="micro-label text-[#62666F] dark:text-[#8E929B]">
              Achievements
            </span>
            <h2 className="mt-0.5 text-lg font-semibold text-[#14161A] dark:text-[#F4F4F5] font-display">
              Savings Milestone Badges
            </h2>
          </div>
          <span className="text-xs font-mono text-[#62666F] dark:text-[#8E929B] tabular-nums">
            {unlockedCount} / {badges.length} UNLOCKED
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`rounded-xl border p-4 flex flex-col justify-between transition-colors duration-200 ${
                badge.unlocked
                  ? 'border-[#A5B4FC]/35 bg-[#A5B4FC]/10 dark:border-[#A5B4FC]/25 dark:bg-[#A5B4FC]/[0.06]'
                  : 'border-black/[0.08] bg-black/[0.02] dark:border-white/[0.07] dark:bg-white/[0.02] opacity-75'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                      badge.unlocked
                        ? 'border-[#A5B4FC]/30 bg-[#A5B4FC]/15'
                        : 'border-black/10 dark:border-white/10 bg-black/[0.04] dark:bg-white/[0.04]'
                    }`}
                  >
                    <BadgeIcon id={badge.id} unlocked={badge.unlocked} />
                  </div>
                  {badge.unlocked ? (
                    <CheckCircle2
                      className="w-4 h-4 text-[#25855A] dark:text-[#4EBA8D] shrink-0"
                      strokeWidth={1.5}
                      aria-label="Unlocked"
                    />
                  ) : (
                    <Lock
                      className="w-4 h-4 text-[#62666F] dark:text-[#8E929B] shrink-0"
                      strokeWidth={1.5}
                      aria-label="Locked"
                    />
                  )}
                </div>

                <h3 className="mt-3 text-sm font-semibold text-[#14161A] dark:text-[#F4F4F5]">
                  {badge.title}
                </h3>
                <p className="mt-1 text-xs text-[#62666F] dark:text-[#8E929B] leading-snug">
                  {badge.description}
                </p>
              </div>

              <p
                className={`mt-3 text-[11px] font-mono font-semibold uppercase tracking-[0.06em] tabular-nums ${
                  badge.unlocked
                    ? 'text-[#25855A] dark:text-[#4EBA8D]'
                    : 'text-[#62666F] dark:text-[#8E929B]'
                }`}
              >
                {badge.progressLabel}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Row 4: Live Smart Alerts (F6) */}
      <div className="space-y-3">
        <h2 className="micro-label text-[#62666F] dark:text-[#8E929B]">
          Live Goal &amp; Activity Alerts
        </h2>
        <SmartAlertsSection
          alerts={smartAlerts}
          onEditGoal={onEditGoal}
          onAddEntry={onAddEntry}
          layout="grid"
        />
      </div>
    </div>
  );
}
