import { Calendar, CheckCircle2, Pencil, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import { SavingsGoal } from '../types/finance';
import {
  daysBetweenISO,
  formatDisplayDate,
  formatINR,
  getLocalTodayISO,
  isValidCalendarDate,
} from '../utils/formatters';
import { AnimatedCurrency, AnimatedPercent } from './AnimatedNumber';

interface SavingsGoalCardProps {
  goal: SavingsGoal;
  currentBalance: number;
  onEditGoal: () => void;
  expanded?: boolean;
}

export function SavingsGoalCard({
  goal,
  currentBalance,
  onEditGoal,
  expanded = false,
}: SavingsGoalCardProps) {
  const today = getLocalTodayISO();
  const safeBalance = Math.max(0, currentBalance);
  const rawPct = goal.targetAmount > 0 ? (safeBalance / goal.targetAmount) * 100 : 0;
  const clampedPct = Math.min(100, Math.max(0, Math.round(rawPct)));
  const remaining = Math.max(0, goal.targetAmount - currentBalance);
  const isReached = currentBalance >= goal.targetAmount;
  const daysLeft = isValidCalendarDate(goal.targetDate)
    ? daysBetweenISO(today, goal.targetDate)
    : 0;

  let timelineLabel = '';
  if (isReached) {
    timelineLabel = 'TARGET REACHED';
  } else if (daysLeft < 0) {
    const overdue = Math.abs(daysLeft);
    timelineLabel = `${overdue} ${overdue === 1 ? 'DAY' : 'DAYS'} OVERDUE`;
  } else if (daysLeft === 0) {
    timelineLabel = 'DUE TODAY';
  } else {
    timelineLabel = `${daysLeft} ${daysLeft === 1 ? 'DAY' : 'DAYS'} LEFT`;
  }

  const milestones = [25, 50, 75, 100];

  return (
    <div className="tactile-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between flex-1">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                isReached
                  ? 'border-[#4EBA8D]/30 bg-[#4EBA8D]/10 text-[#25855A] dark:text-[#4EBA8D]'
                  : 'border-[#A5B4FC]/30 bg-[#A5B4FC]/10 text-[#434F9C] dark:text-[#A5B4FC]'
              }`}
              aria-hidden="true"
            >
              {isReached ? (
                <CheckCircle2 className="w-5 h-5" strokeWidth={1.5} />
              ) : (
                <Target className="w-5 h-5" strokeWidth={1.5} />
              )}
            </div>
            <div className="min-w-0">
              <p className="micro-label text-[#62666F] dark:text-[#8E929B]">
                Savings Target
              </p>
              <h2 className="mt-0.5 text-lg font-semibold text-[#14161A] dark:text-[#F4F4F5] truncate font-display">
                {goal.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onEditGoal}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono rounded-xl border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04] text-[#14161A] dark:text-[#E2E8F0] hover:border-black/20 dark:hover:border-white/20 active:scale-[0.98] transition-[transform,border-color,background-color] duration-200 whitespace-nowrap shrink-0 min-h-9"
          >
            <Pencil className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>EDIT GOAL</span>
          </button>
        </div>

        {/* Amount progress numbers */}
        <div className="mt-6 flex items-baseline justify-between gap-3">
          <div>
            <span className="text-2xl font-semibold text-[#14161A] dark:text-[#F4F4F5]">
              <AnimatedCurrency value={safeBalance} />
            </span>
            <span className="text-xs font-mono text-[#62666F] dark:text-[#8E929B] ml-2 tabular-nums">
              / {formatINR(goal.targetAmount)}
            </span>
          </div>
          <span
            className={`text-sm font-semibold font-mono ${
              isReached
                ? 'text-[#25855A] dark:text-[#4EBA8D]'
                : 'text-[#434F9C] dark:text-[#A5B4FC]'
            }`}
          >
            <AnimatedPercent value={clampedPct} />
          </span>
        </div>

        {/* Fluid animated progress bar with scanline shimmer pass */}
        <div
          className="mt-3 h-3 w-full rounded-full bg-black/[0.06] dark:bg-white/[0.07] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden relative"
          role="progressbar"
          aria-valuenow={clampedPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${goal.title} savings progress`}
        >
          <motion.div
            initial={false}
            animate={{ scaleX: clampedPct / 100 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className={`h-full w-full rounded-full origin-left relative overflow-hidden ${
              isReached ? 'bg-[#4EBA8D]' : 'bg-[#A5B4FC]'
            }`}
          >
            {clampedPct > 0 && (
              <div
                aria-hidden="true"
                className="scanline-shimmer absolute inset-y-0 w-1/3 bg-white/40 blur-[1px]"
              />
            )}
          </motion.div>
        </div>

        {/* Metadata footer */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#62666F] dark:text-[#8E929B] tabular-nums">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>
              {formatDisplayDate(goal.targetDate, 'long')} · {timelineLabel}
            </span>
          </div>
          <span className="text-[#14161A] dark:text-[#E2E8F0] font-medium">
            {isReached ? 'COMPLETE' : `${formatINR(remaining)} TO GO`}
          </span>
        </div>
      </div>

      {expanded && (
        <div className="mt-6 pt-5 border-t border-black/[0.06] dark:border-white/[0.08]">
          <h3 className="micro-label text-[#62666F] dark:text-[#8E929B] mb-3">
            Savings Milestones
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {milestones.map((m) => {
              const targetAtM = Math.round((goal.targetAmount * m) / 100);
              const hit = safeBalance >= targetAtM;
              return (
                <div
                  key={m}
                  className={`rounded-xl border px-3 py-3 ${
                    hit
                      ? 'border-[#A5B4FC]/40 bg-[#A5B4FC]/10 dark:border-[#A5B4FC]/25 dark:bg-[#A5B4FC]/[0.07]'
                      : 'border-black/[0.07] bg-black/[0.02] dark:border-white/[0.07] dark:bg-white/[0.02]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span
                      className={`font-semibold tabular-nums ${
                        hit
                          ? 'text-[#434F9C] dark:text-[#A5B4FC]'
                          : 'text-[#62666F] dark:text-[#8E929B]'
                      }`}
                    >
                      {m}%
                    </span>
                    <span className="text-[11px] text-[#62666F] dark:text-[#8E929B]">
                      {hit ? 'HIT' : 'OPEN'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#14161A] dark:text-[#F4F4F5] font-mono tabular-nums">
                    {formatINR(targetAtM)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
