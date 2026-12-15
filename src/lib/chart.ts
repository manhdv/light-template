/** Shared geometry and formatting for build-time SVG charts. */

export const CHART = {
  width: 360,
  height: 230,
  margin: { top: 16, right: 22, bottom: 38, left: 72 },
} as const;

export const INNER_WIDTH = CHART.width - CHART.margin.left - CHART.margin.right;
export const INNER_HEIGHT = CHART.height - CHART.margin.top - CHART.margin.bottom;

const NUMBER = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });
const DECIMAL = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });

/**
 * Chart units. `vnd` means the numbers are already in the unit stated in the
 * caption (usually tỷ đồng), so no symbol is prefixed at the axis. The caption
 * carries the real unit.
 */
export function formatChartNumber(value: number, unit: 'number' | 'vnd' | 'percent' = 'number'): string {
  if (unit === 'percent') return `${NUMBER.format(value)}%`;
  return NUMBER.format(value);
}

export function formatChartValue(value: number, unit: 'number' | 'vnd' | 'percent' = 'number'): string {
  if (unit === 'percent') return `${DECIMAL.format(value)}%`;
  return NUMBER.format(value);
}

export function domainMax(values: number[]): number {
  const max = Math.max(...values, 0);
  return max <= 0 ? 1 : max * 1.02;
}

export function domainExtent(values: number[]): [number, number] {
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 0);
  if (min === max) return [0, 1];
  return [min * 1.1, max * 1.08];
}
