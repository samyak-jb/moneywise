import React from 'react';
import {
  BookOpen,
  Film,
  Layers,
  TrainFront,
  Utensils,
  Wallet,
} from 'lucide-react';
import { Category } from '../types/finance';

interface CategoryIconProps {
  category: Category;
  size?: 'sm' | 'md';
}

const ICON_MAP: Record<Category, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  'Pocket Money': Wallet,
  'Food & Snacks': Utensils,
  Travel: TrainFront,
  Books: BookOpen,
  Entertainment: Film,
  Other: Layers,
};

const TINT_MAP: Record<Category, string> = {
  'Pocket Money':
    'bg-[#4EBA8D]/10 text-[#25855A] border-[#4EBA8D]/25 dark:bg-[#4EBA8D]/10 dark:text-[#4EBA8D] dark:border-[#4EBA8D]/20',
  'Food & Snacks':
    'bg-[#E05A5A]/10 text-[#B83B3B] border-[#E05A5A]/25 dark:bg-[#E05A5A]/10 dark:text-[#E05A5A] dark:border-[#E05A5A]/20',
  Travel:
    'bg-[#7BA4C7]/10 text-[#3F6B8E] border-[#7BA4C7]/25 dark:bg-[#7BA4C7]/10 dark:text-[#7BA4C7] dark:border-[#7BA4C7]/20',
  Books:
    'bg-[#A5B4FC]/15 text-[#434F9C] border-[#A5B4FC]/30 dark:bg-[#A5B4FC]/10 dark:text-[#A5B4FC] dark:border-[#A5B4FC]/20',
  Entertainment:
    'bg-[#C99D5A]/10 text-[#8F682B] border-[#C99D5A]/25 dark:bg-[#C99D5A]/10 dark:text-[#C99D5A] dark:border-[#C99D5A]/20',
  Other:
    'bg-black/5 text-[#62666F] border-black/10 dark:bg-white/5 dark:text-[#8E929B] dark:border-white/10',
};

export function CategoryIcon({ category, size = 'md' }: CategoryIconProps) {
  const Icon = ICON_MAP[category];
  const boxClass = size === 'sm' ? 'w-8 h-8 rounded-lg' : 'w-10 h-10 rounded-xl';
  const iconClass = size === 'sm' ? 'w-4 h-4' : 'w-4.5 h-4.5';

  return (
    <div
      className={`${boxClass} ${TINT_MAP[category]} border flex items-center justify-center shrink-0`}
      aria-hidden="true"
    >
      <Icon className={iconClass} strokeWidth={1.5} />
    </div>
  );
}
