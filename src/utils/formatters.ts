/**
 * Formats a numeric value in Indian Rupees with Indian numbering system commas (e.g. ₹2,000, ₹1,25,000).
 */
export function formatINR(amount: number, showSign = false): string {
  const isNegative = amount < 0;
  const abs = Math.abs(amount);
  const hasDecimals = Math.round(abs * 100) % 100 !== 0;

  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(abs);

  if (isNegative) {
    return `-₹${formatted}`;
  }
  if (showSign && amount > 0) {
    return `+₹${formatted}`;
  }
  return `₹${formatted}`;
}

/**
 * Returns today's date in the user's local timezone as YYYY-MM-DD.
 */
export function getLocalTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Offsets a YYYY-MM-DD date string by deltaDays in local calendar math.
 */
export function offsetLocalDaysISO(baseISO: string, deltaDays: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + deltaDays);
  const ry = date.getFullYear();
  const rm = String(date.getMonth() + 1).padStart(2, '0');
  const rd = String(date.getDate()).padStart(2, '0');
  return `${ry}-${rm}-${rd}`;
}

/**
 * Validates that a string is a strictly valid, possible calendar date in YYYY-MM-DD format
 * within a reasonable range (2000-01-01 to 2100-12-31).
 */
export function isValidCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  if (y < 2000 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) {
    return false;
  }
  const parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
  );
}

/**
 * Computes whole calendar days from `fromISO` to `toISO` (positive if toISO is in the future).
 */
export function daysBetweenISO(fromISO: string, toISO: string): number {
  const [fy, fm, fd] = fromISO.split('-').map(Number);
  const [ty, tm, td] = toISO.split('-').map(Number);
  const fromUTC = Date.UTC(fy, fm - 1, fd);
  const toUTC = Date.UTC(ty, tm - 1, td);
  return Math.round((toUTC - fromUTC) / (1000 * 60 * 60 * 24));
}

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const FULL_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function formatDisplayDate(dateStr: string, style: 'short' | 'long' = 'short'): string {
  if (!isValidCalendarDate(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  const monthName = style === 'long' ? FULL_MONTHS[m - 1] : SHORT_MONTHS[m - 1];
  return `${d} ${monthName} ${y}`;
}

export function formatRelativeDateLabel(dateStr: string): string {
  const today = getLocalTodayISO();
  if (dateStr === today) return 'Today';
  if (dateStr === offsetLocalDaysISO(today, -1)) return 'Yesterday';
  return formatDisplayDate(dateStr, 'short');
}
