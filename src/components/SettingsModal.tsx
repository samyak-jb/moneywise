import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, RotateCcw, Sparkles, Sun, Trash2, X } from 'lucide-react';
import { ThemeMode } from '../types/finance';

interface SettingsModalProps {
  isOpen: boolean;
  profileName: string;
  theme: ThemeMode;
  onClose: () => void;
  onProfileNameChange: (name: string) => void;
  onThemeChange: (theme: ThemeMode) => void;
  onLoadSampleData: () => void;
  onResetData: () => void;
}

export function SettingsModal({
  isOpen,
  profileName,
  theme,
  onClose,
  onProfileNameChange,
  onThemeChange,
  onLoadSampleData,
  onResetData,
}: SettingsModalProps) {
  const [nameInput, setNameInput] = useState(profileName);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setNameInput(profileName);
    setConfirmReset(false);
  }, [isOpen, profileName]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleSaveName = () => {
    const trimmed = nameInput.trim();
    if (trimmed) {
      onProfileNameChange(trimmed);
    }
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
          aria-labelledby="settings-modal-title"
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
                  Preferences
                </span>
                <h2
                  id="settings-modal-title"
                  className="mt-0.5 text-lg font-semibold text-[#14161A] dark:text-[#F4F4F5] font-display"
                >
                  Settings &amp; Data
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-xl text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5] hover:bg-black/5 dark:hover:bg-white/5 active:scale-[0.96] transition-[transform,background-color] duration-200"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Student Name */}
              <div>
                <label
                  htmlFor="settings-name"
                  className="block micro-label text-[#62666F] dark:text-[#8E929B] mb-2"
                >
                  Student Name
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="settings-name"
                    type="text"
                    maxLength={32}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onBlur={handleSaveName}
                    className="flex-1 min-h-11 px-3 rounded-xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-[#090A0C]/70 text-sm text-[#14161A] dark:text-[#F4F4F5] focus:outline-none focus:border-[#A5B4FC]"
                  />
                  <button
                    type="button"
                    onClick={handleSaveName}
                    className="min-h-11 px-3.5 py-2 rounded-xl bg-[#14161A] text-[#F4F4F5] dark:bg-[#E2E8F0] dark:text-[#090A0C] text-xs font-mono uppercase tracking-[0.08em] font-semibold hover:opacity-90 active:scale-[0.98]"
                  >
                    Save
                  </button>
                </div>
              </div>

              {/* Appearance Shared-Layout Sliding Pill */}
              <div>
                <span className="block micro-label text-[#62666F] dark:text-[#8E929B] mb-2">
                  Surface Theme
                </span>
                <div className="relative grid grid-cols-2 gap-1 p-1 rounded-xl bg-black/5 dark:bg-white/[0.04] border border-black/10 dark:border-white/[0.08]">
                  {(['dark', 'light'] as const).map((mode) => {
                    const active = theme === mode;
                    const Icon = mode === 'dark' ? Moon : Sun;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onThemeChange(mode)}
                        className={`relative z-10 min-h-10 inline-flex items-center justify-center gap-2 rounded-lg text-xs font-mono uppercase tracking-[0.08em] transition-colors duration-200 ${
                          active
                            ? 'text-[#14161A] dark:text-[#F4F4F5]'
                            : 'text-[#62666F] dark:text-[#8E929B] hover:text-[#14161A] dark:hover:text-[#F4F4F5]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="settings-theme-pill"
                            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                            className="absolute inset-0 -z-10 rounded-lg bg-white dark:bg-white/10 border border-black/10 dark:border-white/15 shadow-xs"
                          />
                        )}
                        <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>{mode === 'dark' ? 'Obsidian' : 'Warm Paper'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Data Controls */}
              <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-3">
                <span className="block micro-label text-[#62666F] dark:text-[#8E929B]">
                  Local Storage Controls
                </span>
                <p className="text-xs text-[#62666F] dark:text-[#8E929B]">
                  All transactions and savings goals are saved privately in your browser localStorage.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    onLoadSampleData();
                    onClose();
                  }}
                  className="w-full min-h-11 px-3 py-2 rounded-xl border border-[#A5B4FC]/30 bg-[#A5B4FC]/10 text-[#434F9C] dark:text-[#A5B4FC] text-xs font-mono uppercase tracking-[0.08em] font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#A5B4FC]/20 active:scale-[0.98] transition-[transform,background-color] duration-200"
                >
                  <Sparkles className="w-4 h-4" strokeWidth={1.5} />
                  <span>Load Sample Data (Kabir)</span>
                </button>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="w-full min-h-11 px-3 py-2 rounded-xl border border-[#E05A5A]/30 bg-[#E05A5A]/10 text-[#B83B3B] dark:text-[#E05A5A] text-xs font-mono uppercase tracking-[0.08em] font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#E05A5A]/20 active:scale-[0.98] transition-[transform,background-color] duration-200"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    <span>Reset Data</span>
                  </button>
                ) : (
                  <div className="rounded-xl border border-[#E05A5A]/40 bg-[#E05A5A]/10 p-4 space-y-3">
                    <p className="text-xs font-medium text-[#B83B3B] dark:text-[#E05A5A]">
                      Clear all saved transactions and start with an empty ledger?
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="flex-1 min-h-10 px-3 py-2 rounded-lg border border-black/10 dark:border-white/10 bg-white/80 dark:bg-[#090A0C]/70 text-xs font-mono uppercase tracking-[0.08em] text-[#14161A] dark:text-[#F4F4F5]"
                      >
                        Keep Data
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onResetData();
                          setConfirmReset(false);
                          onClose();
                        }}
                        className="flex-1 min-h-10 px-3 py-2 rounded-lg bg-[#E05A5A] text-white text-xs font-mono uppercase tracking-[0.08em] font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90"
                      >
                        <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>Confirm Reset</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
