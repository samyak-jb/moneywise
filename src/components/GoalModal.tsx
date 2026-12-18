import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, X } from 'lucide-react';
import { SavingsGoal } from '../types/finance';
import { isValidCalendarDate } from '../utils/formatters';

interface GoalModalProps {
  isOpen: boolean;
  goal: SavingsGoal;
  onClose: () => void;
  onSave: (nextGoal: SavingsGoal) => void;
}

interface GoalErrors {
  title?: string;
  targetAmount?: string;
  targetDate?: string;
}

export function GoalModal({ isOpen, goal, onClose, onSave }: GoalModalProps) {
  const [title, setTitle] = useState(goal.title);
  const [targetAmountInput, setTargetAmountInput] = useState(String(goal.targetAmount));
  const [targetDate, setTargetDate] = useState(goal.targetDate);
  const [errors, setErrors] = useState<GoalErrors>({});

  useEffect(() => {
    if (!isOpen) return;
    setTitle(goal.title);
    setTargetAmountInput(String(goal.targetAmount));
    setTargetDate(goal.targetDate);
    setErrors({});
  }, [isOpen, goal]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: GoalErrors = {};

    const cleanTitle = title.trim();
    const parsedAmount = Number(targetAmountInput.trim());

    if (!cleanTitle) {
      nextErrors.title = 'Goal name is required.';
    }

    if (!targetAmountInput.trim()) {
      nextErrors.targetAmount = 'Target amount is required.';
    } else if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      nextErrors.targetAmount = 'Target amount must be greater than ₹0.';
    } else if (parsedAmount > 10_000_000) {
      nextErrors.targetAmount = 'Target amount cannot exceed ₹1,00,00,000.';
    }

    if (!targetDate.trim()) {
      nextErrors.targetDate = 'Target date is required.';
    } else if (!isValidCalendarDate(targetDate.trim())) {
      nextErrors.targetDate = 'Enter a valid calendar date.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSave({
      title: cleanTitle,
      targetAmount: Math.round(parsedAmount * 100) / 100,
      targetDate: targetDate.trim(),
    });
    onClose();
  };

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
          aria-labelledby="goal-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            className="tactile-card w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl"
          >
            <div className="sm:hidden pt-3 pb-1 flex justify-center" aria-hidden="true">
              <div className="w-10 h-1 rounded-full bg-black/20 dark:bg-white/20" />
            </div>

            <div className="px-6 pt-4 sm:pt-6 pb-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3">
              <div>
                <span className="micro-label text-[#62666F] dark:text-[#8E929B]">
                  Goal Calibration
                </span>
                <h2
                  id="goal-modal-title"
                  className="mt-0.5 text-lg font-semibold text-[#14161A] dark:text-[#F4F4F5] font-display"
                >
                  Edit Savings Goal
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

            <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="goal-title"
                  className="block micro-label text-[#62666F] dark:text-[#8E929B] mb-2"
                >
                  Target Item <span className="text-[#E05A5A]">*</span>
                </label>
                <input
                  id="goal-title"
                  type="text"
                  maxLength={60}
                  placeholder="Headphones"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                  }}
                  className={`w-full min-h-12 px-3 rounded-xl border text-sm bg-white/80 dark:bg-[#090A0C]/70 text-[#14161A] dark:text-[#F4F4F5] focus:outline-none focus:ring-2 ${
                    errors.title
                      ? 'border-[#E05A5A] focus:ring-[#E05A5A]/30'
                      : 'border-black/10 dark:border-white/10 focus:border-[#A5B4FC] focus:ring-[#A5B4FC]/20'
                  }`}
                />
                {errors.title && (
                  <p
                    role="alert"
                    className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#B83B3B] dark:text-[#E05A5A]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span>{errors.title}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="goal-amount"
                  className="block micro-label text-[#62666F] dark:text-[#8E929B] mb-2"
                >
                  Target Amount (₹) <span className="text-[#E05A5A]">*</span>
                </label>
                <div className="relative">
                  <span
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-mono font-semibold text-[#62666F] dark:text-[#8E929B]"
                    aria-hidden="true"
                  >
                    ₹
                  </span>
                  <input
                    id="goal-amount"
                    type="text"
                    inputMode="decimal"
                    placeholder="2000"
                    value={targetAmountInput}
                    onChange={(e) => {
                      setTargetAmountInput(e.target.value);
                      if (errors.targetAmount)
                        setErrors((prev) => ({ ...prev, targetAmount: undefined }));
                    }}
                    className={`w-full min-h-12 pl-8 pr-4 rounded-xl border text-base font-mono font-semibold tabular-nums bg-white/80 dark:bg-[#090A0C]/70 text-[#14161A] dark:text-[#F4F4F5] focus:outline-none focus:ring-2 ${
                      errors.targetAmount
                        ? 'border-[#E05A5A] focus:ring-[#E05A5A]/30'
                        : 'border-black/10 dark:border-white/10 focus:border-[#A5B4FC] focus:ring-[#A5B4FC]/20'
                    }`}
                  />
                </div>
                {errors.targetAmount && (
                  <p
                    role="alert"
                    className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#B83B3B] dark:text-[#E05A5A]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span>{errors.targetAmount}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="goal-date"
                  className="block micro-label text-[#62666F] dark:text-[#8E929B] mb-2"
                >
                  Target Date <span className="text-[#E05A5A]">*</span>
                </label>
                <input
                  id="goal-date"
                  type="date"
                  value={targetDate}
                  onChange={(e) => {
                    setTargetDate(e.target.value);
                    if (errors.targetDate)
                      setErrors((prev) => ({ ...prev, targetDate: undefined }));
                  }}
                  className={`w-full min-h-12 px-3 rounded-xl border text-sm font-mono tabular-nums bg-white/80 dark:bg-[#090A0C]/70 text-[#14161A] dark:text-[#F4F4F5] focus:outline-none focus:ring-2 ${
                    errors.targetDate
                      ? 'border-[#E05A5A] focus:ring-[#E05A5A]/30'
                      : 'border-black/10 dark:border-white/10 focus:border-[#A5B4FC] focus:ring-[#A5B4FC]/20'
                  }`}
                />
                {errors.targetDate && (
                  <p
                    role="alert"
                    className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#B83B3B] dark:text-[#E05A5A]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span>{errors.targetDate}</span>
                  </p>
                )}
              </div>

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
                  className="flex-1 min-h-12 px-3 py-2 rounded-xl bg-[#A5B4FC] text-[#090A0C] text-xs font-mono uppercase tracking-[0.08em] font-semibold hover:opacity-90 active:scale-[0.98] transition-[transform,opacity] duration-200"
                >
                  Update Goal
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
