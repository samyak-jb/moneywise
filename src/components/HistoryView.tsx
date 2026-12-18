import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Plus, RotateCcw, Search, X } from 'lucide-react';
import {
  CATEGORIES,
  DateRangePreset,
  Transaction,
  TransactionFilters,
  TransactionType,
} from '../types/finance';
import { computeSummaryMetrics, filterTransactions } from '../utils/analytics';
import {
  formatDisplayDate,
  formatINR,
  getLocalTodayISO,
  offsetLocalDaysISO,
} from '../utils/formatters';
import { TransactionRow } from './TransactionRow';

interface HistoryViewProps {
  transactions: Transaction[];
  filters: TransactionFilters;
  onFiltersChange: (next: TransactionFilters) => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
  onAddNew: () => void;
}

const DATE_PRESETS: Array<{ value: DateRangePreset; label: string }> = [
  { value: 'all', label: 'All Time' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'custom', label: 'Custom Range' },
];

export function HistoryView({
  transactions,
  filters,
  onFiltersChange,
  onEdit,
  onDelete,
  onAddNew,
}: HistoryViewProps) {
  const filtered = filterTransactions(transactions, filters);
  const summary = computeSummaryMetrics(filtered);

  const todayISO = getLocalTodayISO();
  const weekStartISO = offsetLocalDaysISO(todayISO, -6);

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.category !== 'All' ||
    filters.type !== 'all' ||
    filters.datePreset !== 'all';

  const customDateOrderInvalid =
    filters.datePreset === 'custom' &&
    filters.customStart !== '' &&
    filters.customEnd !== '' &&
    filters.customStart > filters.customEnd;

  const resetFilters = () => {
    onFiltersChange({
      search: '',
      category: 'All',
      type: 'all',
      datePreset: 'all',
      customStart: weekStartISO,
      customEnd: todayISO,
    });
  };

  return (
    <div className="space-y-4">
      {/* Filter & Search Card */}
      <section
        aria-label="Filter transactions"
        className="tactile-card rounded-2xl p-4 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {/* Instant Search */}
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#62666F] dark:text-[#8E929B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <input
              type="text"
              value={filters.search}
              onChange={(e) =>
                onFiltersChange({ ...filters, search: e.target.value })
              }
              placeholder="Search by note or category..."
              aria-label="Search transactions by note or category"
              className="w-full min-h-11 pl-10 pr-10 rounded-xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-[#090A0C]/60 text-sm text-[#14161A] dark:text-[#F4F4F5] placeholder:text-[#8E929B] focus:outline-none focus:border-[#A5B4FC] focus:ring-2 focus:ring-[#A5B4FC]/20"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onFiltersChange({ ...filters, search: '' })}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 min-h-8 min-w-8 inline-flex items-center justify-center rounded-lg text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5]"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            )}
          </div>

          {/* Money In / Out Sliding Pill Filter */}
          <div
            className="relative inline-flex items-center p-1 rounded-xl bg-black/5 dark:bg-white/[0.04] border border-black/10 dark:border-white/[0.08] shrink-0"
            role="group"
            aria-label="Filter by entry type"
          >
            {(['all', 'in', 'out'] as Array<TransactionType | 'all'>).map((t) => {
              const active = filters.type === t;
              const label = t === 'all' ? 'ALL' : t === 'in' ? 'MONEY IN' : 'MONEY OUT';
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => onFiltersChange({ ...filters, type: t })}
                  className={`relative z-10 min-h-9 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors duration-200 whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#14161A] dark:text-[#F4F4F5]'
                      : 'text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="history-type-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-white dark:bg-white/10 border border-black/10 dark:border-white/15 shadow-xs"
                    />
                  )}
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Date Range Presets with shared-layout sliding pill */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className="relative inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-black/5 dark:bg-white/[0.04] border border-black/10 dark:border-white/[0.08]"
            role="group"
            aria-label="Date range"
          >
            {DATE_PRESETS.map((preset) => {
              const active = filters.datePreset === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() =>
                    onFiltersChange({ ...filters, datePreset: preset.value })
                  }
                  className={`relative z-10 min-h-9 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors duration-200 whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#14161A] dark:text-[#F4F4F5]'
                      : 'text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="history-date-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-white dark:bg-white/10 border border-black/10 dark:border-white/15 shadow-xs"
                    />
                  )}
                  {preset.label}
                </button>
              );
            })}
          </div>

          {filters.datePreset === 'week' && (
            <span className="text-xs font-mono text-[#62666F] dark:text-[#8E929B] tabular-nums">
              {formatDisplayDate(weekStartISO)} to {formatDisplayDate(todayISO)}
            </span>
          )}
        </div>

        {/* Custom Date Range Pickers */}
        {filters.datePreset === 'custom' && (
          <div className="pt-1 space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="filter-start-date"
                  className="block micro-label text-[#62666F] dark:text-[#8E929B] mb-1.5"
                >
                  From Date
                </label>
                <input
                  id="filter-start-date"
                  type="date"
                  value={filters.customStart}
                  onChange={(e) =>
                    onFiltersChange({ ...filters, customStart: e.target.value })
                  }
                  className="w-full min-h-11 px-3 rounded-xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-[#090A0C]/70 text-sm font-mono tabular-nums text-[#14161A] dark:text-[#F4F4F5] focus:outline-none focus:border-[#A5B4FC]"
                />
              </div>
              <div>
                <label
                  htmlFor="filter-end-date"
                  className="block micro-label text-[#62666F] dark:text-[#8E929B] mb-1.5"
                >
                  To Date
                </label>
                <input
                  id="filter-end-date"
                  type="date"
                  value={filters.customEnd}
                  onChange={(e) =>
                    onFiltersChange({ ...filters, customEnd: e.target.value })
                  }
                  className="w-full min-h-11 px-3 rounded-xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-[#090A0C]/70 text-sm font-mono tabular-nums text-[#14161A] dark:text-[#F4F4F5] focus:outline-none focus:border-[#A5B4FC]"
                />
              </div>
            </div>
            {customDateOrderInvalid && (
              <p
                role="alert"
                className="flex items-center gap-1.5 text-xs font-medium text-[#B83B3B] dark:text-[#E05A5A]"
              >
                <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>Start date must be on or before end date.</span>
              </p>
            )}
          </div>
        )}

        {/* Category Filter Pills */}
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1"
          role="group"
          aria-label="Filter by category"
        >
          {(['All', ...CATEGORIES] as const).map((cat) => {
            const active = filters.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onFiltersChange({ ...filters, category: cat })}
                className={`min-h-9 px-3 py-1.5 rounded-xl text-xs font-medium border transition-[transform,background-color,border-color,color] duration-200 active:scale-[0.98] whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#14161A] bg-[#14161A] text-[#F4F4F5] dark:border-[#E2E8F0] dark:bg-[#E2E8F0] dark:text-[#090A0C]'
                    : 'border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.03] text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Results Header & Ledger List */}
      <section
        aria-label="Saved transactions"
        className="tactile-card rounded-2xl overflow-hidden"
      >
        <div className="px-4 sm:px-6 py-4 border-b border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#62666F] dark:text-[#8E929B] tabular-nums">
            <span className="font-semibold text-[#14161A] dark:text-[#F4F4F5]">
              {filtered.length} {filtered.length === 1 ? 'RECORD' : 'RECORDS'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#25855A] dark:text-[#4EBA8D]">
              IN {formatINR(summary.totalReceived)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#B83B3B] dark:text-[#E05A5A]">
              OUT {formatINR(summary.totalSpent)}
            </span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.08em] text-[#434F9C] dark:text-[#A5B4FC] hover:underline whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        {transactions.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <p className="text-sm font-medium text-[#14161A] dark:text-[#F4F4F5]">
              Your ledger is empty
            </p>
            <p className="mt-1 text-xs text-[#62666F] dark:text-[#8E929B] max-w-xs mx-auto">
              Add your first pocket money entry or daily expense to start tracking.
            </p>
            <button
              type="button"
              onClick={onAddNew}
              className="mt-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#14161A] text-[#F4F4F5] dark:bg-[#F4F4F5] dark:text-[#090A0C] text-xs font-mono uppercase tracking-[0.08em] hover:opacity-90 active:scale-[0.98] transition-[transform,opacity] duration-200 min-h-10"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Log First Entry</span>
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <p className="text-sm font-medium text-[#14161A] dark:text-[#F4F4F5]">
              No matching transactions
            </p>
            <p className="mt-1 text-xs text-[#62666F] dark:text-[#8E929B]">
              Try adjusting your search query, category, or date range.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-black/10 dark:border-white/10 text-xs font-mono uppercase tracking-[0.08em] text-[#14161A] dark:text-[#F4F4F5] hover:bg-black/[0.03] dark:hover:bg-white/[0.04] min-h-10"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Reset Filters</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
            <AnimatePresence initial={false}>
              {filtered.map((tx) => (
                <TransactionRow
                  key={tx.id}
                  transaction={tx}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>
    </div>
  );
}
