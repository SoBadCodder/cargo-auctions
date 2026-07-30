export const EMPTY_VALUE = '—';

const rubFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});

const perKmFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 2,
});

const dayMonthFormatter = new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit' });

const fullDateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const dateTimeFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatMoney(value: number | null, currency = 'RUB'): string {
  if (value === null) return EMPTY_VALUE;
  if (currency === 'RUB') return rubFormatter.format(value);
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPricePerKm(value: number | null): string {
  if (value === null) return EMPTY_VALUE;
  return `${perKmFormatter.format(value)}/км`;
}

export function formatDayMonth(value: string | null): string {
  const date = toDate(value);
  return date ? dayMonthFormatter.format(date) : EMPTY_VALUE;
}

export function formatFullDate(value: string | null): string {
  const date = toDate(value);
  return date ? fullDateFormatter.format(date) : EMPTY_VALUE;
}

export function formatDateTime(value: string | null): string {
  const date = toDate(value);
  return date ? dateTimeFormatter.format(date) : EMPTY_VALUE;
}

export function formatWeight(weightKg: number | null): string {
  if (weightKg === null) return EMPTY_VALUE;
  if (weightKg >= 1000) {
    const tons = weightKg / 1000;
    return `${formatNumber(tons)} т`;
  }
  return `${formatNumber(weightKg)} кг`;
}

export function formatVolume(volumeM3: number | null): string {
  if (volumeM3 === null) return EMPTY_VALUE;
  return `${formatNumber(volumeM3)} м³`;
}

export function formatText(value: string | null | undefined): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : EMPTY_VALUE;
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(value);
}

function toDate(value: string | null): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}
