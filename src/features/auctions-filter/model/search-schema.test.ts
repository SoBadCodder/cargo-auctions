import { describe, expect, it } from 'vitest';

import { parseAuctionsSearch } from './search-schema';

describe('parseAuctionsSearch', () => {
  it('returns defaults for empty input', () => {
    expect(parseAuctionsSearch({})).toEqual({ page: 1 });
  });

  it('keeps valid values', () => {
    const result = parseAuctionsSearch({
      page: 3,
      cargo_num: 'A-100',
      status: 'Trading',
      statuses: ['Active', 'Trading'],
      auc_type: 'Down',
      load_city: 'msk',
      is_available: true,
      price_from: 50000,
      price_to: 90000,
      load_date_from: '2026-03-01',
    });

    expect(result).toMatchObject({
      page: 3,
      cargo_num: 'A-100',
      status: 'Trading',
      statuses: ['Active', 'Trading'],
      auc_type: 'Down',
      load_city: 'msk',
      is_available: true,
      price_from: 50000,
      price_to: 90000,
      load_date_from: '2026-03-01',
    });
  });

  it('falls back to page 1 for invalid page', () => {
    expect(parseAuctionsSearch({ page: 'abc' }).page).toBe(1);
    expect(parseAuctionsSearch({ page: -5 }).page).toBe(1);
    expect(parseAuctionsSearch({ page: 0 }).page).toBe(1);
  });

  it('drops invalid enum values instead of throwing', () => {
    const result = parseAuctionsSearch({ status: 'XXX', auc_type: 'Nope' });
    expect(result.status).toBeUndefined();
    expect(result.auc_type).toBeUndefined();
  });

  it('drops negative prices and empty strings', () => {
    const result = parseAuctionsSearch({ price_from: -5, cargo_num: '   ' });
    expect(result.price_from).toBeUndefined();
    expect(result.cargo_num).toBeUndefined();
  });

  it('drops malformed dates', () => {
    expect(parseAuctionsSearch({ load_date_from: '01.03.2026' }).load_date_from).toBeUndefined();
  });

  it('drops invalid item inside statuses array', () => {
    expect(parseAuctionsSearch({ statuses: ['Active', 'WRONG'] }).statuses).toBeUndefined();
  });
});
