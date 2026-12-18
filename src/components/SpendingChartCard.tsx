import { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, PieChart as PieChartIcon, Plus } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Category, CategoryBreakdownItem } from '../types/finance';
import { formatINR } from '../utils/formatters';
import { AnimatedCurrency } from './AnimatedNumber';

interface SpendingChartCardProps {
  breakdown: CategoryBreakdownItem[];
  totalSpent: number;
  isDark: boolean;
  onAddExpense: () => void;
}

type ChartMode = 'donut' | 'bar';

const PATTERN_IDS: Record<Category, string> = {
  'Food & Snacks': 'mw-pattern-hatch-food',
  Books: 'mw-pattern-cross-books',
  Travel: 'mw-pattern-dots-travel',
  Entertainment: 'mw-pattern-scan-fun',
  'Pocket Money': 'mw-pattern-rev-pocket',
  Other: 'mw-pattern-grid-other',
};

function ChartPatternDefs({ prefix }: { prefix: string }) {
  return (
    <defs>
      {/* Diagonal fine hatching — Food & Snacks (#E05A5A) */}
      <pattern
        id={`${prefix}-${PATTERN_IDS['Food & Snacks']}`}
        width="6"
        height="6"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <rect width="6" height="6" fill="#E05A5A" fillOpacity="0.82" />
        <line x1="0" y1="0" x2="0" y2="6" stroke="#090A0C" strokeWidth="1.2" strokeOpacity="0.35" />
      </pattern>

      {/* Cross-hatch lines — Books (#A5B4FC) */}
      <pattern
        id={`${prefix}-${PATTERN_IDS.Books}`}
        width="7"
        height="7"
        patternUnits="userSpaceOnUse"
      >
        <rect width="7" height="7" fill="#A5B4FC" fillOpacity="0.84" />
        <path
          d="M 0 3.5 L 7 3.5 M 3.5 0 L 3.5 7"
          stroke="#090A0C"
          strokeWidth="0.9"
          strokeOpacity="0.28"
        />
      </pattern>

      {/* Dot-matrix fill — Travel (#7BA4C7) */}
      <pattern
        id={`${prefix}-${PATTERN_IDS.Travel}`}
        width="6"
        height="6"
        patternUnits="userSpaceOnUse"
      >
        <rect width="6" height="6" fill="#7BA4C7" fillOpacity="0.82" />
        <circle cx="2" cy="2" r="0.9" fill="#090A0C" fillOpacity="0.38" />
      </pattern>

      {/* Horizontal micro-scanlines — Entertainment (#C99D5A) */}
      <pattern
        id={`${prefix}-${PATTERN_IDS.Entertainment}`}
        width="5"
        height="5"
        patternUnits="userSpaceOnUse"
      >
        <rect width="5" height="5" fill="#C99D5A" fillOpacity="0.84" />
        <line x1="0" y1="2.5" x2="5" y2="2.5" stroke="#090A0C" strokeWidth="1" strokeOpacity="0.32" />
      </pattern>

      {/* Reverse diagonal hatch — Pocket Money (#4EBA8D) */}
      <pattern
        id={`${prefix}-${PATTERN_IDS['Pocket Money']}`}
        width="6"
        height="6"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-45)"
      >
        <rect width="6" height="6" fill="#4EBA8D" fillOpacity="0.82" />
        <line x1="0" y1="0" x2="0" y2="6" stroke="#090A0C" strokeWidth="1.2" strokeOpacity="0.3" />
      </pattern>

      {/* Subtle vertical weave — Other (#8E929B) */}
      <pattern
        id={`${prefix}-${PATTERN_IDS.Other}`}
        width="5"
        height="5"
        patternUnits="userSpaceOnUse"
      >
        <rect width="5" height="5" fill="#8E929B" fillOpacity="0.78" />
        <line x1="2.5" y1="0" x2="2.5" y2="5" stroke="#090A0C" strokeWidth="1" strokeOpacity="0.3" />
      </pattern>
    </defs>
  );
}

interface TooltipPayloadItem {
  payload: CategoryBreakdownItem;
}

function CustomChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl bg-[#FAF9F6]/90 dark:bg-[#14161A]/85 backdrop-blur-xl text-[#14161A] dark:text-[#F4F4F5] px-3 py-2.5 text-xs shadow-xl border border-black/10 dark:border-white/15">
      <div className="flex items-center gap-2 font-medium">
        <span
          className="w-2 h-2 rounded-xs shrink-0"
          style={{ backgroundColor: item.color }}
        />
        <span>{item.category}</span>
      </div>
      <div className="mt-1 font-mono tabular-nums text-[#62666F] dark:text-[#8E929B]">
        <span className="text-[#14161A] dark:text-[#F4F4F5] font-semibold">
          {formatINR(item.amount)}
        </span>{' '}
        · {item.percentage}% · {item.count} {item.count === 1 ? 'entry' : 'entries'}
      </div>
    </div>
  );
}

export function SpendingChartCard({
  breakdown,
  totalSpent,
  isDark,
  onAddExpense,
}: SpendingChartCardProps) {
  const [chartMode, setChartMode] = useState<ChartMode>('donut');

  const axisColor = isDark ? '#8E929B' : '#62666F';
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(20,22,26,0.08)';
  const strokeColor = isDark ? '#090A0C' : '#F3F2EE';

  return (
    <div className="tactile-card rounded-2xl p-5 sm:p-6 flex flex-col flex-1">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="micro-label text-[#62666F] dark:text-[#8E929B]">
            Category Telemetry
          </span>
          <h2 className="mt-1 text-lg font-semibold text-[#14161A] dark:text-[#F4F4F5] font-display">
            Spending Breakdown
          </h2>
        </div>

        {/* Shared-layout sliding pill Donut / Bar toggle */}
        <div
          className="relative inline-flex items-center p-1 rounded-xl bg-black/5 dark:bg-white/[0.04] border border-black/10 dark:border-white/[0.08]"
          role="group"
          aria-label="Chart type"
        >
          {(['donut', 'bar'] as const).map((mode) => {
            const active = chartMode === mode;
            const Icon = mode === 'donut' ? PieChartIcon : BarChart3;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setChartMode(mode)}
                className={`relative z-10 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 min-h-8 ${
                  active
                    ? 'text-[#14161A] dark:text-[#F4F4F5]'
                    : 'text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="chart-mode-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 -z-10 rounded-lg bg-white dark:bg-white/10 border border-black/10 dark:border-white/15 shadow-xs"
                  />
                )}
                <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{mode === 'donut' ? 'DONUT' : 'BAR'}</span>
              </button>
            );
          })}
        </div>
      </div>

      {breakdown.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4">
          <p className="text-sm font-medium text-[#14161A] dark:text-[#F4F4F5]">
            No expenses recorded yet
          </p>
          <p className="text-xs text-[#62666F] dark:text-[#8E929B] mt-1.5 max-w-xs">
            Log a canteen snack, metro ride, or textbook expense to inspect your textured category split.
          </p>
          <button
            type="button"
            onClick={onAddExpense}
            className="mt-4 inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono uppercase tracking-[0.08em] rounded-xl bg-[#14161A] text-[#F4F4F5] dark:bg-[#F4F4F5] dark:text-[#090A0C] hover:opacity-90 active:scale-[0.98] transition-[transform,opacity] duration-200 min-h-10"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Log First Expense</span>
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Textured Recharts Container */}
          <div className="md:col-span-6 h-60 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              {chartMode === 'donut' ? (
                <PieChart>
                  <ChartPatternDefs prefix="donut" />
                  <Pie
                    data={breakdown}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={88}
                    paddingAngle={3}
                    stroke={strokeColor}
                    strokeWidth={1.5}
                  >
                    {breakdown.map((entry) => (
                      <Cell
                        key={entry.category}
                        fill={`url(#donut-${PATTERN_IDS[entry.category]})`}
                        stroke={entry.color}
                        strokeWidth={1}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomChartTooltip />} />
                </PieChart>
              ) : (
                <BarChart
                  data={breakdown}
                  margin={{ top: 10, right: 8, left: -12, bottom: 8 }}
                >
                  <ChartPatternDefs prefix="bar" />
                  <CartesianGrid strokeDasharray="2 4" vertical={false} stroke={gridColor} />
                  <XAxis
                    dataKey="category"
                    tick={{ fill: axisColor, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val: string) =>
                      val === 'Food & Snacks'
                        ? 'FOOD'
                        : val === 'Entertainment'
                          ? 'FUN'
                          : val === 'Pocket Money'
                            ? 'IN'
                            : val.toUpperCase()
                    }
                  />
                  <YAxis
                    tick={{ fill: axisColor, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v: number) => `₹${v}`}
                  />
                  <Tooltip
                    content={<CustomChartTooltip />}
                    cursor={{ fill: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(20,22,26,0.04)' }}
                  />
                  <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={42}>
                    {breakdown.map((entry) => (
                      <Cell
                        key={entry.category}
                        fill={`url(#bar-${PATTERN_IDS[entry.category]})`}
                        stroke={entry.color}
                        strokeWidth={1}
                      />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>

            {chartMode === 'donut' && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="micro-label text-[#62666F] dark:text-[#8E929B]">
                  TOTAL
                </span>
                <span className="mt-0.5 text-base font-semibold text-[#14161A] dark:text-[#F4F4F5]">
                  <AnimatedCurrency value={totalSpent} />
                </span>
              </div>
            )}
          </div>

          {/* Breakdown List */}
          <div className="md:col-span-6 divide-y divide-black/[0.06] dark:divide-white/[0.07]">
            {breakdown.map((item) => (
              <div
                key={item.category}
                className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0 border border-black/15 dark:border-white/20"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-[#14161A] dark:text-[#F4F4F5] truncate">
                    {item.category}
                  </span>
                </div>
                <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums">
                  <span className="text-xs text-[#62666F] dark:text-[#8E929B]">
                    {item.percentage}%
                  </span>
                  <span className="text-sm font-semibold text-[#14161A] dark:text-[#F4F4F5] min-w-16 text-right">
                    {formatINR(item.amount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
