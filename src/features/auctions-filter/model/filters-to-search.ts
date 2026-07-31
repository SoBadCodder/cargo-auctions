import type { AuctionsSearch } from './search-schema';

export type AuctionsFilterValues = Omit<AuctionsSearch, 'page'>;

function isMeaningful(value: unknown): boolean {
  if (value === undefined || value === null) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

export const emptyFilterValues: AuctionsFilterValues = {};

export function filtersToSearch(values: AuctionsFilterValues): AuctionsSearch {
  const search: AuctionsSearch = { page: 1 };
  for (const [key, value] of Object.entries(values)) {
    if (isMeaningful(value)) {
      Reflect.set(search, key, value);
    }
  }
  return search;
}

export function hasActiveFilters(values: AuctionsFilterValues): boolean {
  return Object.values(values).some(isMeaningful);
}
