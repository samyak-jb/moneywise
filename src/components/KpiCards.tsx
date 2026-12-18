import { ArrowDownLeft, ArrowUpRight, IndianRupee } from 'lucide-react';
import { motion } from 'framer-motion';
import { SummaryMetrics } from '../utils/analytics';
import { AnimatedCurrency } from './AnimatedNumber';

interface KpiCardsProps {
  summary: SummaryMetrics;
}

export function KpiCards({ summary }: KpiCardsProps) {
  const isNegativeBalance = summary.currentBalance < 0;

  return (
    <section aria-label="Financial summary" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* Total Received */}
      <motion.div
        whileHover={{ y: -1 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="tactile-card rounded-2xl p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="micro-label text-[#62666F] dark:text-[#8E929B]">
            Total Received
          </span>
          <span
            className="w-8 h-8 rounded-lg border border-[#4EBA8D]/25 bg-[#4EBA8D]/10 text-[#25855A] dark:text-[#4EBA8D] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <ArrowDownLeft className="w-4 h-4" strokeWidth={1.5} />
          </span>
        </div>
        <p className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-[#25855A] dark:text-[#4EBA8D]">
          <AnimatedCurrency value={summary.totalReceived} />
        </p>
        <p className="mt-2 text-xs font-mono text-[#62666F] dark:text-[#8E929B] tabular-nums">
          MONEY IN · {summary.inCount} {summary.inCount === 1 ? 'ENTRY' : 'ENTRIES'}
        </p>
      </motion.div>

      {/* Total Spent */}
      <motion.div
        whileHover={{ y: -1 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="tactile-card rounded-2xl p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="micro-label text-[#62666F] dark:text-[#8E929B]">
            Total Spent
          </span>
          <span
            className="w-8 h-8 rounded-lg border border-[#E05A5A]/25 bg-[#E05A5A]/10 text-[#B83B3B] dark:text-[#E05A5A] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
          </span>
        </div>
        <p className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-[#B83B3B] dark:text-[#E05A5A]">
          <AnimatedCurrency value={summary.totalSpent} />
        </p>
        <p className="mt-2 text-xs font-mono text-[#62666F] dark:text-[#8E929B] tabular-nums">
          MONEY OUT · {summary.outCount} {summary.outCount === 1 ? 'ENTRY' : 'ENTRIES'}
        </p>
      </motion.div>

      {/* Current Balance */}
      <motion.div
        whileHover={{ y: -1 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="tactile-card rounded-2xl p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="micro-label text-[#62666F] dark:text-[#8E929B]">
            Current Balance
          </span>
          <span
            className="w-8 h-8 rounded-lg border border-[#A5B4FC]/30 bg-[#A5B4FC]/10 text-[#434F9C] dark:text-[#A5B4FC] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <IndianRupee className="w-4 h-4" strokeWidth={1.5} />
          </span>
        </div>
        <p
          className={`mt-3 text-2xl sm:text-3xl font-semibold tracking-tight ${
            isNegativeBalance
              ? 'text-[#B83B3B] dark:text-[#E05A5A]'
              : 'text-[#14161A] dark:text-[#F4F4F5]'
          }`}
        >
          <AnimatedCurrency value={summary.currentBalance} />
        </p>
        <p className="mt-2 text-xs font-mono text-[#62666F] dark:text-[#8E929B]">
          {isNegativeBalance ? 'OVERSPENT · LOG POCKET MONEY' : 'AVAILABLE FOR SAVINGS'}
        </p>
      </motion.div>
    </section>
  );
}
