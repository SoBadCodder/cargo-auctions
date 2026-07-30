import { describe, expect, it } from 'vitest';

import {
  EMPTY_VALUE,
  formatDateTime,
  formatDayMonth,
  formatFullDate,
  formatMoney,
  formatPricePerKm,
  formatText,
  formatVolume,
  formatWeight,
} from './format';

const normalizeSpaces = (value: string): string =>
  value.replace(new RegExp('[\\u00a0\\u202f]', 'g'), ' ');

describe('formatMoney', () => {
  it('formats RUB without fraction digits', () => {
    expect(normalizeSpaces(formatMoney(120000))).toBe('120 000 ₽');
  });

  it('returns dash for null', () => {
    expect(formatMoney(null)).toBe(EMPTY_VALUE);
  });
});

describe('formatPricePerKm', () => {
  it('appends per-km suffix', () => {
    expect(formatPricePerKm(45.5)).toContain('/км');
  });

  it('returns dash for null', () => {
    expect(formatPricePerKm(null)).toBe(EMPTY_VALUE);
  });
});

describe('date formatters', () => {
  it('formats day-month', () => {
    expect(formatDayMonth('2026-03-08')).toBe('08.03');
  });

  it('formats full date', () => {
    expect(formatFullDate('2026-03-08')).toBe('08.03.2026');
  });

  it('formats date-time', () => {
    expect(formatDateTime('2026-03-08T14:30:00Z')).toMatch(/08\.03\.2026/);
  });

  it('returns dash for null and invalid input', () => {
    expect(formatFullDate(null)).toBe(EMPTY_VALUE);
    expect(formatFullDate('not-a-date')).toBe(EMPTY_VALUE);
  });
});

describe('formatWeight', () => {
  it('shows tons for >= 1000 kg', () => {
    expect(formatWeight(20000)).toBe('20 т');
  });

  it('shows kg for < 1000', () => {
    expect(normalizeSpaces(formatWeight(800))).toBe('800 кг');
  });

  it('returns dash for null', () => {
    expect(formatWeight(null)).toBe(EMPTY_VALUE);
  });
});

describe('formatVolume', () => {
  it('appends cubic meters', () => {
    expect(formatVolume(82)).toBe('82 м³');
  });
});

describe('formatText', () => {
  it('returns dash for null, undefined and blank', () => {
    expect(formatText(null)).toBe(EMPTY_VALUE);
    expect(formatText(undefined)).toBe(EMPTY_VALUE);
    expect(formatText('   ')).toBe(EMPTY_VALUE);
  });

  it('trims and returns non-empty text', () => {
    expect(formatText('  ООО Ромашка ')).toBe('ООО Ромашка');
  });
});
