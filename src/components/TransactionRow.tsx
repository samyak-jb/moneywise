import { motion } from 'framer-motion';
import { Pencil, Trash2 } from 'lucide-react';
import { Transaction } from '../types/finance';
import { formatINR, formatRelativeDateLabel } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

interface TransactionRowProps {
  transaction: Transaction;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
}

export function TransactionRow({ transaction, onEdit, onDelete }: TransactionRowProps) {
  const isIn = transaction.type === 'in';
  const primaryLabel = transaction.note.trim() ? transaction.note : transaction.category;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -12 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="py-3.5 px-4 sm:px-6 flex items-center justify-between gap-3 hover:bg-black/[0.025] dark:hover:bg-white/[0.03] transition-colors duration-200"
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <CategoryIcon category={transaction.category} size="md" />

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-[#14161A] dark:text-[#F4F4F5] truncate">
            {primaryLabel}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono text-[#62666F] dark:text-[#8E929B]">
            <span>{transaction.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatRelativeDateLabel(transaction.date)}</span>
            <span aria-hidden="true">·</span>
            <span>{isIn ? 'IN' : 'OUT'}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <span
          className={`text-sm sm:text-base font-semibold font-mono tabular-nums mr-1 sm:mr-2 ${
            isIn
              ? 'text-[#25855A] dark:text-[#4EBA8D]'
              : 'text-[#B83B3B] dark:text-[#E05A5A]'
          }`}
        >
          {formatINR(transaction.amount, true)}
        </span>

        <button
          type="button"
          onClick={() => onEdit(transaction)}
          aria-label={`Edit ${primaryLabel}`}
          title="Edit transaction"
          className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-xl text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] active:scale-[0.96] transition-[transform,background-color,color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5B4FC]"
        >
          <Pencil className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <button
          type="button"
          onClick={() => onDelete(transaction)}
          aria-label={`Delete ${primaryLabel}`}
          title="Delete transaction"
          className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-xl text-[#62666F] dark:text-[#8E929B] hover:text-[#B83B3B] dark:hover:text-[#E05A5A] hover:bg-[#E05A5A]/10 active:scale-[0.96] transition-[transform,background-color,color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A5A]"
        >
          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>
    </motion.div>
  );
}
