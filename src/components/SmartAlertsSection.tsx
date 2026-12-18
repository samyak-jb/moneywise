import { Flame, PieChart, Target } from 'lucide-react';
import { SmartAlertItem } from '../types/finance';

interface SmartAlertsSectionProps {
  alerts: SmartAlertItem[];
  onEditGoal?: () => void;
  onAddEntry?: () => void;
  layout?: 'grid' | 'stack';
}

const TONE_STYLES: Record<
  SmartAlertItem['tone'],
  { iconBox: string; label: string; borderAccent: string }
> = {
  indigo: {
    iconBox: 'border-[#A5B4FC]/30 bg-[#A5B4FC]/10 text-[#434F9C] dark:text-[#A5B4FC]',
    label: 'text-[#434F9C] dark:text-[#A5B4FC]',
    borderAccent: 'border-[#A5B4FC]/25',
  },
  emerald: {
    iconBox: 'border-[#4EBA8D]/30 bg-[#4EBA8D]/10 text-[#25855A] dark:text-[#4EBA8D]',
    label: 'text-[#25855A] dark:text-[#4EBA8D]',
    borderAccent: 'border-[#4EBA8D]/25',
  },
  coral: {
    iconBox: 'border-[#E05A5A]/30 bg-[#E05A5A]/10 text-[#B83B3B] dark:text-[#E05A5A]',
    label: 'text-[#B83B3B] dark:text-[#E05A5A]',
    borderAccent: 'border-[#E05A5A]/25',
  },
  amber: {
    iconBox: 'border-[#C99D5A]/30 bg-[#C99D5A]/10 text-[#8F682B] dark:text-[#C99D5A]',
    label: 'text-[#8F682B] dark:text-[#C99D5A]',
    borderAccent: 'border-[#C99D5A]/25',
  },
};

function AlertIcon({ kind }: { kind: SmartAlertItem['kind'] }) {
  if (kind === 'goal') return <Target className="w-4 h-4" strokeWidth={1.5} />;
  if (kind === 'category') return <PieChart className="w-4 h-4" strokeWidth={1.5} />;
  return <Flame className="w-4 h-4" strokeWidth={1.5} />;
}

export function SmartAlertsSection({
  alerts,
  onEditGoal,
  onAddEntry,
  layout = 'grid',
}: SmartAlertsSectionProps) {
  return (
    <section
      aria-label="Smart money alerts"
      className={
        layout === 'grid'
          ? 'grid grid-cols-1 md:grid-cols-3 gap-4'
          : 'grid grid-cols-1 gap-4'
      }
    >
      {alerts.map((alert) => {
        const style = TONE_STYLES[alert.tone];
        return (
          <div
            key={alert.id}
            className="tactile-card rounded-2xl p-4 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${style.iconBox}`}
                aria-hidden="true"
              >
                <AlertIcon kind={alert.kind} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className={`micro-label ${style.label}`}>
                  {alert.title}
                </h3>
                <p className="mt-1.5 text-sm font-medium text-[#14161A] dark:text-[#F4F4F5] leading-snug">
                  {alert.message}
                </p>
                {alert.detail && (
                  <p className="mt-1.5 text-xs font-mono text-[#62666F] dark:text-[#8E929B]">
                    {alert.detail}
                  </p>
                )}
              </div>
            </div>

            {alert.kind === 'goal' && onEditGoal && alert.tone === 'amber' && (
              <div className="pl-11">
                <button
                  type="button"
                  onClick={onEditGoal}
                  className="text-xs font-mono uppercase tracking-[0.08em] text-[#434F9C] dark:text-[#A5B4FC] hover:underline"
                >
                  Update goal date
                </button>
              </div>
            )}

            {alert.kind === 'streak' && onAddEntry && alert.tone !== 'emerald' && (
              <div className="pl-11">
                <button
                  type="button"
                  onClick={onAddEntry}
                  className="text-xs font-mono uppercase tracking-[0.08em] text-[#434F9C] dark:text-[#A5B4FC] hover:underline"
                >
                  Log an entry now
                </button>
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
