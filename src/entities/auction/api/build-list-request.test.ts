import { describe, expect, it } from 'vitest';

import { buildAuctionListRequest, cleanFilters } from './build-list-request';

describe('cleanFilters', () => {
  it('drops undefined, null, empty strings and empty arrays', () => {
    const result = cleanFilters({
      cargo_num: '',
      status: null,
      statuses: [],
      auc_type: 'Up',
      load_city: '  ',
      price_from: 0,
      is_available: false,
    });

    expect(result).toEqual({ auc_type: 'Up', price_from: 0, is_available: false });
  });

  it('keeps meaningful zero and false values', () => {
    const result = cleanFilters({ price_from: 0, is_bidder: false });
    expect(result).toEqual({ price_from: 0, is_bidder: false });
  });
});

describe('buildAuctionListRequest', () => {
  it('always includes pagination', () => {
    const request = buildAuctionListRequest({}, 2, 20);
    expect(request).toEqual({ pagination: { page: 2, page_size: 20 } });
  });

  it('omits filters key when nothing meaningful is provided', () => {
    const request = buildAuctionListRequest({ cargo_num: '', statuses: [] }, 1, 10);
    expect(request.filters).toBeUndefined();
  });

  it('includes only meaningful filters', () => {
    const request = buildAuctionListRequest(
      { cargo_num: 'A-100', status: null, price_to: 500000 },
      1,
      10,
    );

    expect(request).toEqual({
      pagination: { page: 1, page_size: 10 },
      filters: { cargo_num: 'A-100', price_to: 500000 },
    });
  });
});
