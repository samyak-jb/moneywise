import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowDownLeft, ArrowUpRight, X } from 'lucide-react';
import { CATEGORIES, Category, Transaction, TransactionType } from '../types/finance';
import {
  getLocalTodayISO,
  isValidCalendarDate,
  offsetLocalDaysISO,
} from '../utils/formatters';

interface TransactionModalProps {
  isOpen: boolean;
  editingTransaction: Transaction | null;
  defaultType?: TransactionType;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    date: string;
    type: TransactionType;
    category: Category;
    amount: number;
    note: string;
  }) => void;
}

interface FormErrors {
  amount?: string;
  date?: string;
  category?: string;
}

export function TransactionModal({
  isOpen,
  editingTransaction,
  defaultType = 'out',
  onClose,
  onSave,
}: TransactionModalProps) {
  const [type, setType] = useState<TransactionType>(defaultType);
  const [date, setDate] = useState<string>(getLocalTodayISO());
  const [category, setCategory] = useState<Category>(
    defaultType === 'in' ? 'Pocket Money' : 'Food & Snacks'
  );
  const [amountInput, setAmountInput] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingTransaction) {
      setType(editingTransaction.type);
      setDate(editingTransaction.date);
      setCategory(editingTransaction.category);
      setAmountInput(String(editingTransaction.amount));
      setNote(editingTransaction.note);
      setErrors({});
    } else {
      setType(defaultType);
      setDate(getLocalTodayISO());
      setCategory(defaultType === 'in' ? 'Pocket Money' : 'Food & Snacks');
      setAmountInput('');
      setNote('');
      setErrors({});
    }
  }, [isOpen, editingTransaction, defaultType]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    if (!editingTransaction) {
      if (nextType === 'in' && category === 'Food & Snacks') {
        setCategory('Pocket Money');
      } else if (nextType === 'out' && category === 'Pocket Money') {
        setCategory('Food & Snacks');
      }
    }
  };

  const validate = (): { valid: boolean; parsedAmount: number } => {
    const nextErrors: FormErrors = {};
    const trimmedAmount = amountInput.trim();
    const parsedAmount = Number(trimmedAmount);

    if (!trimmedAmount) {
      nextErrors.amount = 'Amount is required.';
    } else if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      nextErrors.amount = 'Enter a valid amount greater than ₹0.';
    } else if (parsedAmount > 10_000_000) {
      nextErrors.amount = 'Amount cannot exceed ₹1,00,00,000.';
    }

    if (!date.trim()) {
      nextErrors.date = 'Date is required.';
    } else if (!isValidCalendarDate(date.trim())) {
      nextErrors.date = 'Enter a valid calendar date.';
    }

    if (!category || !CATEGORIES.includes(category)) {
      nextErrors.category = 'Please choose a category.';
    }

    setErrors(nextErrors);
    return {
      valid: Object.keys(nextErrors).length === 0,
      parsedAmount: Math.round(parsedAmount * 100) / 100,
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { valid, parsedAmount } = validate();
    if (!valid) return;

    onSave({
      id: editingTransaction?.id,
      date: date.trim(),
      type,
      category,
      amount: parsedAmount,
      note: note.trim(),
    });
    onClose();
  };

  const todayISO = getLocalTodayISO();
  const yesterdayISO = offsetLocalDaysISO(todayISO, -1);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tx-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            className="tactile-card w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[92vh] overflow-y-auto"
          >
            {/* Mobile drag handle */}
            <div className="sm:hidden pt-3 pb-1 flex justify-center" aria-hidden="true">
              <div className="w-10 h-1 rounded-full bg-black/20 dark:bg-white/20" />
            </div>

            <div className="px-6 pt-4 sm:pt-6 pb-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3">
              <div>
                <span className="micro-label text-[#62666F] dark:text-[#8E929B]">
                  {editingTransaction ? 'Modify Record' : 'New Ledger Record'}
                </span>
                <h2
                  id="tx-modal-title"
                  className="mt-0.5 text-lg font-semibold text-[#14161A] dark:text-[#F4F4F5] font-display"
                >
                  {editingTransaction ? 'Edit Transaction' : 'Add Entry'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-xl text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5] hover:bg-black/5 dark:hover:bg-white/5 active:scale-[0.96] transition-[transform,background-color] duration-200"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="p-6 space-y-5">
              {/* Money In / Money Out Shared-Layout Sliding Pill Toggle */}
              <div>
                <span className="block micro-label text-[#62666F] dark:text-[#8E929B] mb-2">
                  Entry Type
                </span>
                <div className="relative grid grid-cols-2 gap-1 p-1 rounded-xl bg-black/5 dark:bg-white/[0.04] border border-black/10 dark:border-white/[0.08]">
                  {(['in', 'out'] as const).map((entryType) => {
                    const active = type === entryType;
                    const Icon = entryType === 'in' ? ArrowDownLeft : ArrowUpRight;
                    return (
                      <button
                        key={entryType}
                        type="button"
                        onClick={() => handleTypeSwitch(entryType)}
                        className={`relative z-10 min-h-11 inline-flex items-center justify-center gap-2 rounded-lg text-xs font-mono uppercase tracking-[0.08em] transition-colors duration-200 ${
                          active
                            ? entryType === 'in'
                              ? 'text-[#090A0C]'
                              : 'text-white'
                            : 'text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="tx-modal-type-pill"
                            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                            className={`absolute inset-0 -z-10 rounded-lg ${
                              entryType === 'in' ? 'bg-[#4EBA8D]' : 'bg-[#E05A5A]'
                            }`}
                          />
                        )}
                        <Icon className="w-4 h-4" strokeWidth={1.5} />
                        <span>{entryType === 'in' ? 'Money In' : 'Money Out'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Amount */}
              <div>
                <label
                  htmlFor="tx-amount"
                  className="block micro-label text-[#62666F] dark:text-[#8E929B] mb-2"
                >
                  Amount (₹) <span className="text-[#E05A5A]">*</span>
                </label>
                <div className="relative">
                  <span
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-mono font-semibold text-[#62666F] dark:text-[#8E929B]"
                    aria-hidden="true"
                  >
                    ₹
                  </span>
                  <input
                    id="tx-amount"
                    type="text"
                    inputMode="decimal"
                    placeholder="250"
                    value={amountInput}
                    onChange={(e) => {
                      setAmountInput(e.target.value);
                      if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
                    }}
                    className={`w-full min-h-12 pl-8 pr-4 rounded-xl border text-base font-mono font-semibold tabular-nums bg-white/80 dark:bg-[#090A0C]/70 text-[#14161A] dark:text-[#F4F4F5] placeholder:text-[#8E929B]/60 focus:outline-none focus:ring-2 ${
                      errors.amount
                        ? 'border-[#E05A5A] focus:ring-[#E05A5A]/30'
                        : 'border-black/10 dark:border-white/10 focus:border-[#A5B4FC] focus:ring-[#A5B4FC]/20'
                    }`}
                  />
                </div>
                {errors.amount && (
                  <p
                    role="alert"
                    className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#B83B3B] dark:text-[#E05A5A]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span>{errors.amount}</span>
                  </p>
                )}
              </div>

              {/* Category */}
              <div>
                <span className="block micro-label text-[#62666F] dark:text-[#8E929B] mb-2">
                  Category <span className="text-[#E05A5A]">*</span>
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CATEGORIES.map((cat) => {
                    const selected = category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setCategory(cat);
                          if (errors.category) setErrors((prev) => ({ ...prev, category: undefined }));
                        }}
                        className={`min-h-10 px-3 py-2 rounded-xl text-xs font-medium border text-center transition-[transform,background-color,border-color,color] duration-200 active:scale-[0.98] whitespace-nowrap truncate ${
                          selected
                            ? 'border-[#A5B4FC] bg-[#A5B4FC]/15 text-[#434F9C] dark:text-[#A5B4FC] dark:bg-[#A5B4FC]/10'
                            : 'border-black/10 dark:border-white/10 text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5] hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
                {errors.category && (
                  <p
                    role="alert"
                    className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#B83B3B] dark:text-[#E05A5A]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span>{errors.category}</span>
                  </p>
                )}
              </div>

              {/* Date */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="tx-date"
                    className="micro-label text-[#62666F] dark:text-[#8E929B]"
                  >
                    Date <span className="text-[#E05A5A]">*</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setDate(todayISO);
                        if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                      }}
                      className="px-2 py-1 text-[11px] font-mono uppercase rounded-lg bg-black/5 dark:bg-white/[0.05] text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5]"
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDate(yesterdayISO);
                        if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                      }}
                      className="px-2 py-1 text-[11px] font-mono uppercase rounded-lg bg-black/5 dark:bg-white/[0.05] text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5]"
                    >
                      Yesterday
                    </button>
                  </div>
                </div>
                <input
                  id="tx-date"
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                  }}
                  className={`w-full min-h-12 px-3 rounded-xl border text-sm font-mono tabular-nums bg-white/80 dark:bg-[#090A0C]/70 text-[#14161A] dark:text-[#F4F4F5] focus:outline-none focus:ring-2 ${
                    errors.date
                      ? 'border-[#E05A5A] focus:ring-[#E05A5A]/30'
                      : 'border-black/10 dark:border-white/10 focus:border-[#A5B4FC] focus:ring-[#A5B4FC]/20'
                  }`}
                />
                {errors.date && (
                  <p
                    role="alert"
                    className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#B83B3B] dark:text-[#E05A5A]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span>{errors.date}</span>
                  </p>
                )}
              </div>

              {/* Note (Optional) */}
              <div>
                <label
                  htmlFor="tx-note"
                  className="block micro-label text-[#62666F] dark:text-[#8E929B] mb-2"
                >
                  Note <span className="opacity-60">(Optional)</span>
                </label>
                <input
                  id="tx-note"
                  type="text"
                  maxLength={120}
                  placeholder="Canteen samosa and chai"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full min-h-12 px-3 rounded-xl border border-black/10 dark:border-white/10 text-sm bg-white/80 dark:bg-[#090A0C]/70 text-[#14161A] dark:text-[#F4F4F5] placeholder:text-[#8E929B]/60 focus:outline-none focus:border-[#A5B4FC] focus:ring-2 focus:ring-[#A5B4FC]/20"
                />
              </div>

              {/* Actions */}
              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 min-h-12 px-3 py-2 rounded-xl border border-black/10 dark:border-white/10 text-xs font-mono uppercase tracking-[0.08em] text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5] hover:bg-black/[0.03] dark:hover:bg-white/[0.04] active:scale-[0.98] transition-[transform,background-color,color] duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`flex-1 min-h-12 px-3 py-2 rounded-xl text-xs font-mono uppercase tracking-[0.08em] font-semibold active:scale-[0.98] transition-[transform,opacity] duration-200 hover:opacity-90 ${
                    type === 'in'
                      ? 'bg-[#4EBA8D] text-[#090A0C]'
                      : 'bg-[#14161A] text-[#F4F4F5] dark:bg-[#E2E8F0] dark:text-[#090A0C]'
                  }`}
                >
                  {editingTransaction ? 'Save Changes' : 'Save Entry'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
