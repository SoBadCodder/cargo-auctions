import { describe, expect, it } from 'vitest';

import { filtersToSearch, hasActiveFilters } from './filters-to-search';

describe('filtersToSearch', () => {
  it('resets page to 1', () => {
    expect(filtersToSearch({ cargo_num: 'A-1' }).page).toBe(1);
    expect(filtersToSearch({}).page).toBe(1);
  });

  it('keeps meaningful filters and drops empty ones', () => {
    const search = filtersToSearch({
      cargo_num: 'A-1',
      load_city: '',
      statuses: [],
      auc_type: 'Up',
      price_from: 0,
    });

    expect(search).toEqual({ page: 1, cargo_num: 'A-1', auc_type: 'Up', price_from: 0 });
  });
});

describe('hasActiveFilters', () => {
  it('is false for empty values', () => {
    expect(hasActiveFilters({})).toBe(false);
    expect(hasActiveFilters({ cargo_num: '', statuses: [] })).toBe(false);
  });

  it('is true when any meaningful filter is set', () => {
    expect(hasActiveFilters({ auc_type: 'Down' })).toBe(true);
    expect(hasActiveFilters({ is_available: false })).toBe(true);
  });
});
