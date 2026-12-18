import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  LayoutDashboard,
  Moon,
  Plus,
  RotateCcw,
  Settings,
  Sparkles,
  Sun,
  Target,
} from 'lucide-react';
import { CoachView } from './components/CoachView';
import { GoalModal } from './components/GoalModal';
import { HistoryView } from './components/HistoryView';
import { KpiCards } from './components/KpiCards';
import { SavingsGoalCard } from './components/SavingsGoalCard';
import { SettingsModal } from './components/SettingsModal';
import { SmartAlertsSection } from './components/SmartAlertsSection';
import { SpendingChartCard } from './components/SpendingChartCard';
import { TactileBackdrop } from './components/TactileBackdrop';
import { TransactionModal } from './components/TransactionModal';
import { TransactionRow } from './components/TransactionRow';
import { createSampleGoal, createSampleTransactions } from './data/sampleData';
import {
  AppTab,
  Category,
  SavingsGoal,
  ThemeMode,
  Transaction,
  TransactionFilters,
  TransactionType,
} from './types/finance';
import {
  computeSmartAlerts,
  computeSpendingByCategory,
  computeSummaryMetrics,
  sortTransactionsNewestFirst,
} from './utils/analytics';
import { formatINR, getLocalTodayISO, offsetLocalDaysISO } from './utils/formatters';
import {
  DEFAULT_MONTHLY_BUDGET,
  loadInitialState,
  saveGoal,
  saveMonthlyBudget,
  saveProfileName,
  saveTheme,
  saveTransactions,
} from './utils/storage';

interface UndoState {
  transaction: Transaction;
  message: string;
}

function MoneyWiseMark() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="6"
        className="stroke-black/20 dark:stroke-white/25 fill-black/5 dark:fill-white/5"
        strokeWidth="1.25"
      />
      <path
        d="M8 8H16M8 11.5H16M11 8C13.2 8 14.4 9.1 14.4 10.8C14.4 12.6 13 13.8 10.7 13.8H8.6L13.6 18"
        className="stroke-[#14161A] dark:stroke-[#F4F4F5]"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const STAGGER_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.02,
    },
  },
};

const STAGGER_ITEM = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function App() {
  const initialState = useMemo(() => loadInitialState(), []);

  const [transactions, setTransactions] = useState<Transaction[]>(initialState.transactions);
  const [goal, setGoal] = useState<SavingsGoal>(initialState.goal);
  const [monthlyBudget, setMonthlyBudget] = useState<number>(initialState.monthlyBudget);
  const [profileName, setProfileName] = useState<string>(initialState.profileName);
  const [theme, setTheme] = useState<ThemeMode>(initialState.theme);
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');

  const todayISO = getLocalTodayISO();
  const [filters, setFilters] = useState<TransactionFilters>({
    search: '',
    category: 'All',
    type: 'all',
    datePreset: 'all',
    customStart: offsetLocalDaysISO(todayISO, -6),
    customEnd: todayISO,
  });

  // Modals
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txModalDefaultType, setTxModalDefaultType] = useState<TransactionType>('out');
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  // Undo & feedback toast
  const [undoState, setUndoState] = useState<UndoState | null>(null);
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const statusTimerRef = useRef<number | null>(null);

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Persist transactions
  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  // Persist goal
  useEffect(() => {
    saveGoal(goal);
  }, [goal]);

  // Persist monthly budget
  useEffect(() => {
    saveMonthlyBudget(monthlyBudget);
  }, [monthlyBudget]);

  // Persist profile name
  useEffect(() => {
    saveProfileName(profileName);
  }, [profileName]);

  // Cleanup timers
  useEffect(() => {
    return () => {
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    };
  }, []);

  const showStatusToast = (msg: string) => {
    setStatusToast(msg);
    if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    statusTimerRef.current = window.setTimeout(() => {
      setStatusToast(null);
    }, 3200);
  };

  // Derived analytics
  const sortedTransactions = useMemo(
    () => sortTransactionsNewestFirst(transactions),
    [transactions]
  );
  const summary = useMemo(
    () => computeSummaryMetrics(sortedTransactions),
    [sortedTransactions]
  );
  const categoryBreakdown = useMemo(
    () => computeSpendingByCategory(sortedTransactions),
    [sortedTransactions]
  );
  const smartAlerts = useMemo(
    () => computeSmartAlerts(sortedTransactions, goal),
    [sortedTransactions, goal]
  );

  // Handlers
  const openAddModal = (defaultType: TransactionType = 'out') => {
    setEditingTx(null);
    setTxModalDefaultType(defaultType);
    setTxModalOpen(true);
  };

  const openEditModal = (tx: Transaction) => {
    setEditingTx(tx);
    setTxModalOpen(true);
  };

  const handleSaveTransaction = (data: {
    id?: string;
    date: string;
    type: TransactionType;
    category: Category;
    amount: number;
    note: string;
  }) => {
    if (data.id) {
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.id === data.id
            ? {
                ...tx,
                date: data.date,
                type: data.type,
                category: data.category,
                amount: data.amount,
                note: data.note,
              }
            : tx
        )
      );
      showStatusToast('Transaction updated');
    } else {
      const newTx: Transaction = {
        id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        date: data.date,
        type: data.type,
        category: data.category,
        amount: data.amount,
        note: data.note,
        createdAt: Date.now(),
      };
      setTransactions((prev) => [newTx, ...prev]);
      showStatusToast('Entry added');
    }
  };

  const handleDeleteTransaction = (tx: Transaction) => {
    setTransactions((prev) => prev.filter((item) => item.id !== tx.id));
    const label = tx.note.trim() || tx.category;
    setUndoState({
      transaction: tx,
      message: `Deleted "${label}" (${formatINR(tx.amount)})`,
    });

    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => {
      setUndoState(null);
    }, 6000);
  };

  const handleUndoDelete = () => {
    if (!undoState) return;
    const restored = undoState.transaction;
    setTransactions((prev) => {
      if (prev.some((item) => item.id === restored.id)) return prev;
      return [restored, ...prev];
    });
    setUndoState(null);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  };

  const handleLoadSampleData = () => {
    const sampleTxs = createSampleTransactions();
    const sampleGoal = createSampleGoal();
    setTransactions(sampleTxs);
    setGoal(sampleGoal);
    setMonthlyBudget(DEFAULT_MONTHLY_BUDGET);
    setProfileName('Kabir');
    setUndoState(null);
    showStatusToast('Loaded sample data for Kabir');
  };

  const handleResetData = () => {
    setTransactions([]);
    setGoal({
      title: 'Savings Goal',
      targetAmount: 2000,
      targetDate: createSampleGoal().targetDate,
    });
    setMonthlyBudget(DEFAULT_MONTHLY_BUDGET);
    setUndoState(null);
    showStatusToast('All transactions cleared');
  };

  const navItems: Array<{
    id: AppTab;
    label: string;
    icon: typeof LayoutDashboard;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'history', label: 'History', icon: Clock },
    { id: 'goal', label: 'Goal', icon: Target },
    { id: 'coach', label: 'Coach', icon: Sparkles },
  ];

  const recentTransactions = sortedTransactions.slice(0, 5);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#F3F2EE] dark:bg-[#090A0C] text-[#14161A] dark:text-[#F4F4F5] overflow-x-hidden transition-colors duration-300">
        <TactileBackdrop />

        {/* Skip to content link for keyboard navigation */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-3 focus:py-2 focus:rounded-xl focus:bg-[#14161A] focus:text-[#F4F4F5] text-xs font-mono uppercase"
        >
          Skip to content
        </a>

        {/* Desktop Floating Smoked-Glass Navigation with Shared-Layout Sliding Pill */}
        <div className="hidden md:flex sticky top-4 z-30 justify-center px-6 pointer-events-none">
          <header className="tactile-card pointer-events-auto w-full max-w-6xl rounded-2xl p-2 flex items-center justify-between gap-6">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="px-2.5 py-1.5 rounded-lg inline-flex items-center gap-2.5 text-base font-semibold text-[#14161A] dark:text-[#F4F4F5] font-display whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5B4FC]"
            >
              <MoneyWiseMark />
              <span>MoneyWise</span>
            </button>

            <nav className="relative flex items-center gap-1" aria-label="Main navigation">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative z-10 px-3.5 py-2 rounded-lg text-xs font-mono uppercase tracking-[0.08em] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5B4FC] ${
                      active
                        ? 'text-[#14161A] dark:text-[#F4F4F5]'
                        : 'text-[#62666F] hover:text-[#14161A] dark:text-[#8E929B] dark:hover:text-[#F4F4F5]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="desktop-nav-pill"
                        transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                        className="absolute inset-0 -z-10 rounded-lg bg-black/[0.06] dark:bg-white/[0.08] border border-black/10 dark:border-white/15"
                      />
                    )}
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                aria-label={theme === 'light' ? 'Switch to Obsidian dark mode' : 'Switch to Warm Paper light mode'}
                title={theme === 'light' ? 'Obsidian mode' : 'Warm Paper mode'}
                className="w-9 h-9 rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04] inline-flex items-center justify-center text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5] active:scale-[0.96] transition-[transform,color,border-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5B4FC]"
              >
                {theme === 'light' ? (
                  <Moon className="w-4 h-4" strokeWidth={1.5} />
                ) : (
                  <Sun className="w-4 h-4" strokeWidth={1.5} />
                )}
              </button>

              <button
                type="button"
                onClick={() => setSettingsModalOpen(true)}
                aria-label="Open settings"
                title="Settings and Data"
                className="w-9 h-9 rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04] inline-flex items-center justify-center text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5] active:scale-[0.96] transition-[transform,color,border-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5B4FC]"
              >
                <Settings className="w-4 h-4" strokeWidth={1.5} />
              </button>

              <button
                type="button"
                onClick={() => openAddModal('out')}
                className="px-3.5 py-2 rounded-lg bg-[#14161A] text-[#F4F4F5] dark:bg-[#E2E8F0] dark:text-[#090A0C] text-xs font-mono uppercase tracking-[0.08em] font-semibold inline-flex items-center gap-1.5 hover:opacity-90 active:scale-[0.97] transition-[transform,opacity] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5B4FC] whitespace-nowrap shrink-0 min-h-9"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Add Entry</span>
              </button>
            </div>
          </header>
        </div>

        {/* Mobile Compact Sticky Header */}
        <header className="md:hidden sticky top-0 z-30 h-12 bg-[#F3F2EE]/85 dark:bg-[#090A0C]/85 backdrop-blur-xl border-b border-black/10 dark:border-white/[0.08] px-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#14161A] dark:text-[#F4F4F5] font-display whitespace-nowrap shrink-0"
          >
            <MoneyWiseMark />
            <span>MoneyWise</span>
          </button>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-lg text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5]"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Sun className="w-4 h-4" strokeWidth={1.5} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettingsModalOpen(true)}
              aria-label="Open settings"
              className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-lg text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5]"
            >
              <Settings className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </header>

        {/* Main Content Container */}
        <main
          id="main-content"
          className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-24 md:pb-12"
        >
          {/* Page Header */}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="micro-label text-[#62666F] dark:text-[#8E929B]">
                {activeTab === 'dashboard' && 'Student Ledger'}
                {activeTab === 'history' && 'Records & Filters'}
                {activeTab === 'goal' && 'Target Calibration'}
                {activeTab === 'coach' && 'Local Intelligence'}
              </span>
              <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-[#14161A] dark:text-[#F4F4F5] font-display">
                {activeTab === 'dashboard' && `${profileName}'s MoneyWise`}
                {activeTab === 'history' && 'Transaction History'}
                {activeTab === 'goal' && 'Savings Goal'}
                {activeTab === 'coach' && 'Insights & Coach'}
              </h1>
              <p className="mt-1 text-sm text-[#62666F] dark:text-[#8E929B]">
                {activeTab === 'dashboard' &&
                  'Pocket money, daily expenses, and live goal pace in one view'}
                {activeTab === 'history' &&
                  'Search, filter, edit, or clean up your saved entries'}
                {activeTab === 'goal' &&
                  'Track your target amount, milestones, and daily savings pace'}
                {activeTab === 'coach' &&
                  'Monthly budget cap, zero spend streaks, badges, and rule based coaching'}
              </p>
            </div>
          </div>

          {/* Staggered Tab Content Transitions */}
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="tab-dashboard"
                variants={STAGGER_CONTAINER}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                className="space-y-5"
              >
                <motion.div variants={STAGGER_ITEM}>
                  <KpiCards summary={summary} />
                </motion.div>

                <motion.div variants={STAGGER_ITEM}>
                  <SmartAlertsSection
                    alerts={smartAlerts}
                    onEditGoal={() => setGoalModalOpen(true)}
                    onAddEntry={() => openAddModal('out')}
                    layout="grid"
                  />
                </motion.div>

                <motion.div
                  variants={STAGGER_ITEM}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
                >
                  <div className="lg:col-span-7 flex flex-col">
                    <SpendingChartCard
                      breakdown={categoryBreakdown}
                      totalSpent={summary.totalSpent}
                      isDark={theme === 'dark'}
                      onAddExpense={() => openAddModal('out')}
                    />
                  </div>

                  <div className="lg:col-span-5 flex flex-col">
                    <SavingsGoalCard
                      goal={goal}
                      currentBalance={summary.currentBalance}
                      onEditGoal={() => setGoalModalOpen(true)}
                    />
                  </div>
                </motion.div>

                {/* Recent Transactions Card */}
                <motion.section
                  variants={STAGGER_ITEM}
                  aria-label="Recent transactions"
                  className="tactile-card rounded-2xl overflow-hidden"
                >
                  <div className="px-4 sm:px-6 py-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3">
                    <div>
                      <span className="micro-label text-[#62666F] dark:text-[#8E929B]">
                        Latest Activity
                      </span>
                      <h2 className="mt-0.5 text-base font-semibold text-[#14161A] dark:text-[#F4F4F5] font-display">
                        Recent Transactions
                      </h2>
                    </div>

                    {sortedTransactions.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('history')}
                        className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.08em] text-[#434F9C] dark:text-[#A5B4FC] hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>View All ({sortedTransactions.length})</span>
                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    )}
                  </div>

                  {recentTransactions.length === 0 ? (
                    <div className="py-12 px-6 text-center">
                      <p className="text-sm font-medium text-[#14161A] dark:text-[#F4F4F5]">
                        No entries yet
                      </p>
                      <p className="mt-1 text-xs text-[#62666F] dark:text-[#8E929B]">
                        Tap Add Entry to record pocket money or a snack expense.
                      </p>
                      <button
                        type="button"
                        onClick={() => openAddModal('in')}
                        className="mt-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#14161A] text-[#F4F4F5] dark:bg-[#E2E8F0] dark:text-[#090A0C] text-xs font-mono uppercase tracking-[0.08em] font-semibold hover:opacity-90 active:scale-[0.97] min-h-10"
                      >
                        <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>Log First Entry</span>
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
                      <AnimatePresence initial={false}>
                        {recentTransactions.map((tx) => (
                          <TransactionRow
                            key={tx.id}
                            transaction={tx}
                            onEdit={openEditModal}
                            onDelete={handleDeleteTransaction}
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                </motion.section>
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div
                key="tab-history"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <HistoryView
                  transactions={sortedTransactions}
                  filters={filters}
                  onFiltersChange={setFilters}
                  onEdit={openEditModal}
                  onDelete={handleDeleteTransaction}
                  onAddNew={() => openAddModal('out')}
                />
              </motion.div>
            )}

            {activeTab === 'goal' && (
              <motion.div
                key="tab-goal"
                variants={STAGGER_CONTAINER}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                className="space-y-5"
              >
                <motion.div variants={STAGGER_ITEM}>
                  <SavingsGoalCard
                    goal={goal}
                    currentBalance={summary.currentBalance}
                    onEditGoal={() => setGoalModalOpen(true)}
                    expanded
                  />
                </motion.div>

                <motion.div variants={STAGGER_ITEM}>
                  <SmartAlertsSection
                    alerts={smartAlerts.filter((a) => a.kind === 'goal')}
                    onEditGoal={() => setGoalModalOpen(true)}
                    layout="stack"
                  />
                </motion.div>

                <motion.div
                  variants={STAGGER_ITEM}
                  className="tactile-card rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-[#14161A] dark:text-[#F4F4F5]">
                      Boost your {goal.title} fund
                    </h3>
                    <p className="text-xs text-[#62666F] dark:text-[#8E929B] mt-1">
                      Log pocket money or freelance earnings to advance your progress bar toward 100%.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAddModal('in')}
                    className="min-h-10 px-3.5 py-2 rounded-xl bg-[#4EBA8D] text-[#090A0C] text-xs font-mono uppercase tracking-[0.08em] font-semibold inline-flex items-center gap-1.5 hover:opacity-90 active:scale-[0.97] transition-[transform,opacity] duration-200 whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Add Pocket Money</span>
                  </button>
                </motion.div>
              </motion.div>
            )}

            {activeTab === 'coach' && (
              <motion.div
                key="tab-coach"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <CoachView
                  transactions={sortedTransactions}
                  goal={goal}
                  monthlyBudget={monthlyBudget}
                  smartAlerts={smartAlerts}
                  onUpdateMonthlyBudget={(nextBudget) => {
                    setMonthlyBudget(nextBudget);
                    showStatusToast('Monthly budget updated');
                  }}
                  onEditGoal={() => setGoalModalOpen(true)}
                  onAddEntry={() => openAddModal('out')}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <footer
            aria-label="Project notice"
            className="mt-8 tactile-card rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
          >
            <p className="font-mono tracking-[0.06em] uppercase text-[#14161A] dark:text-[#F4F4F5]">
              Made by SAMYAK BOHRA · Hyderabad
            </p>
            <p className="text-[#62666F] dark:text-[#8E929B]">
              For educational project purposes only. No data will be recorded or saved externally.
            </p>
          </footer>
        </main>

        {/* Mobile Floating + Add Button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => openAddModal('out')}
          aria-label="Add transaction"
          className="md:hidden fixed bottom-20 right-4 z-40 w-12 h-12 rounded-2xl bg-[#14161A] text-[#F4F4F5] dark:bg-[#E2E8F0] dark:text-[#090A0C] border border-black/15 dark:border-white/25 shadow-xl flex items-center justify-center"
        >
          <Plus className="w-5 h-5" strokeWidth={1.75} />
        </motion.button>

        {/* Mobile Sticky Bottom Tab Bar with Shared-Layout Sliding Indicator */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#F3F2EE]/90 dark:bg-[#14161A]/90 backdrop-blur-xl border-t border-black/10 dark:border-white/[0.08] grid grid-cols-4 items-center px-2"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative h-12 flex flex-col items-center justify-center gap-1 rounded-xl transition-colors duration-200 ${
                  active
                    ? 'text-[#14161A] dark:text-[#F4F4F5]'
                    : 'text-[#62666F] dark:text-[#8E929B]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 -z-10 rounded-xl bg-black/[0.06] dark:bg-white/[0.08] border border-black/10 dark:border-white/10"
                  />
                )}
                <Icon className="w-4 h-4" strokeWidth={1.5} />
                <span className="text-[10px] font-mono uppercase tracking-[0.06em]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Undo Delete Toast */}
        <AnimatePresence>
          {undoState && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              role="status"
              aria-live="polite"
              className="fixed bottom-20 md:bottom-6 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-50 sm:min-w-80 max-w-md bg-[#14161A]/95 dark:bg-[#14161A]/95 backdrop-blur-xl text-[#F4F4F5] rounded-2xl px-4 py-3 shadow-2xl border border-white/15 flex items-center justify-between gap-3"
            >
              <span className="text-xs font-mono truncate">{undoState.message}</span>
              <button
                type="button"
                onClick={handleUndoDelete}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#A5B4FC] text-[#090A0C] text-xs font-mono uppercase font-semibold whitespace-nowrap shrink-0 hover:opacity-90 active:scale-[0.97]"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Undo</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Brief Confirmation Toast */}
        <AnimatePresence>
          {statusToast && !undoState && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              role="status"
              aria-live="polite"
              className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#14161A]/95 backdrop-blur-xl text-[#F4F4F5] rounded-xl px-4 py-2 text-xs font-mono uppercase tracking-[0.06em] shadow-xl border border-white/15 whitespace-nowrap"
            >
              {statusToast}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modals / Drawers */}
        <TransactionModal
          isOpen={txModalOpen}
          editingTransaction={editingTx}
          defaultType={txModalDefaultType}
          onClose={() => {
            setTxModalOpen(false);
            setEditingTx(null);
          }}
          onSave={handleSaveTransaction}
        />

        <GoalModal
          isOpen={goalModalOpen}
          goal={goal}
          onClose={() => setGoalModalOpen(false)}
          onSave={(nextGoal) => {
            setGoal(nextGoal);
            showStatusToast('Savings goal updated');
          }}
        />

        <SettingsModal
          isOpen={settingsModalOpen}
          profileName={profileName}
          theme={theme}
          onClose={() => setSettingsModalOpen(false)}
          onProfileNameChange={(name) => {
            setProfileName(name);
            showStatusToast('Name updated');
          }}
          onThemeChange={setTheme}
          onLoadSampleData={handleLoadSampleData}
          onResetData={handleResetData}
        />
      </div>
    </MotionConfig>
  );
}
