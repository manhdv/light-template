/** Formatting helpers shared by pages, components and chart SVGs. */

const DATE = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
});

const LONG_DATE = new Intl.DateTimeFormat('vi-VN', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatDate(date: Date): string {
  return DATE.format(date);
}

export function formatLongDate(date: Date): string {
  return LONG_DATE.format(date);
}

export function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/** Financial-statement style: negatives in parentheses, null as an em dash. */
export function formatStatementValue(value: number | null, decimals = 0): string {
  if (value === null || Number.isNaN(value)) return '—';
  const formatted = formatNumber(Math.abs(value), decimals);
  return value < 0 ? `(${formatted})` : formatted;
}

/** Vietnamese dong, the default unit for every figure on the site. */
export function formatVnd(value: number, decimals = 0): string {
  return `${formatNumber(value, decimals)} VNĐ`;
}

export function formatCompact(value: number): string {
  return new Intl.NumberFormat('vi-VN', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatPercent(value: number, decimals = 1): string {
  return `${formatNumber(value, decimals)}%`;
}

/** Parse a display delta like "+4,2%" or "-1.200" into a sign + cleaned text. */
export function parseDelta(delta: string): { sign: 'pos' | 'neg' | 'flat'; text: string } {
  const trimmed = delta.trim();
  if (trimmed.startsWith('+')) return { sign: 'pos', text: trimmed };
  if (trimmed.startsWith('-') || trimmed.startsWith('−')) return { sign: 'neg', text: trimmed };
  return { sign: 'flat', text: trimmed };
}

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}
