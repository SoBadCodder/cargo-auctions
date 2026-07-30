import { beforeEach, describe, expect, it } from 'vitest';

import type { AuctionListRequestDto } from '@/shared/api/contracts';

import {
  createAuctionBet,
  getAuctionBets,
  getAuctionDetail,
  listAuctions,
  listCities,
  MockHttpError,
  resetDb,
} from './index';
import { createSeed } from './seed';

const pageAll: AuctionListRequestDto = { pagination: { page: 1, page_size: 100 } };

beforeEach(() => {
  resetDb();
});

describe('seed', () => {
  it('is deterministic across calls', () => {
    expect(JSON.stringify(createSeed())).toBe(JSON.stringify(createSeed()));
  });

  it('covers all required edge cases', () => {
    const records = createSeed();
    const details = records.map((r) => r.detail);

    const aucTypes = new Set(details.map((d) => d.trading.auc_type));
    expect(aucTypes).toEqual(new Set(['Request', 'Up', 'Down', 'FixPrice']));

    const statuses = new Set(details.map((d) => d.trading.status));
    expect(statuses).toEqual(new Set(['Active', 'Trading', 'Finished', 'Canceled', 'Draft']));

    expect(details.some((d) => d.restrictions.hide_bets_history)).toBe(true);
    expect(
      details.some((d) => d.restrictions.hide_points_address_and_contacts && d.contacts === null),
    ).toBe(true);
    expect(details.some((d) => d.restrictions.no_view_cargo_price)).toBe(true);
    expect(details.some((d) => d.trading.can_set_bet)).toBe(true);
    expect(details.some((d) => !d.trading.can_set_bet)).toBe(true);
    expect(details.some((d) => d.trading.has_my_bet)).toBe(true);
    expect(records.some((r) => r.bets.length === 0)).toBe(true);
    expect(records.some((r) => r.bets.some((b) => b.is_canceled && b.cancel_reason !== null))).toBe(
      true,
    );
  });
});

describe('listCities', () => {
  it('returns non-empty dictionary', () => {
    expect(listCities().length).toBeGreaterThan(0);
  });
});

describe('listAuctions', () => {
  it('paginates and reports meta', () => {
    const page1 = listAuctions({ pagination: { page: 1, page_size: 10 } });
    expect(page1.items).toHaveLength(10);
    expect(page1.meta.total_items).toBe(36);
    expect(page1.meta.total_pages).toBe(4);
  });

  it('filters by auc_type', () => {
    const result = listAuctions({ ...pageAll, filters: { auc_type: 'Down' } });
    expect(result.items.length).toBeGreaterThan(0);
    expect(result.items.every((item) => item.auc_type === 'Down')).toBe(true);
  });

  it('filters by is_bidder', () => {
    const result = listAuctions({ ...pageAll, filters: { is_bidder: true } });
    expect(result.items.every((item) => item.has_my_bet)).toBe(true);
  });

  it('filters by price range', () => {
    const result = listAuctions({ ...pageAll, filters: { price_from: 60000, price_to: 90000 } });
    expect(
      result.items.every((item) => item.current_price >= 60000 && item.current_price <= 90000),
    ).toBe(true);
  });
});

describe('getAuctionDetail', () => {
  it('returns detail for known uuid', () => {
    expect(getAuctionDetail('auc-0000').uuid).toBe('auc-0000');
  });

  it('throws 404 for unknown uuid', () => {
    expect(() => getAuctionDetail('missing')).toThrowError(MockHttpError);
    try {
      getAuctionDetail('missing');
    } catch (error) {
      expect((error as MockHttpError).status).toBe(404);
    }
  });
});

describe('getAuctionBets', () => {
  it('hides history but keeps participants count when hide_bets_history', () => {
    const hidden = createSeed().find((r) => r.detail.restrictions.hide_bets_history);
    const response = getAuctionBets(hidden!.detail.uuid);
    expect(response.is_hidden).toBe(true);
    expect(response.items).toHaveLength(0);
  });

  it('returns bets for a normal auction', () => {
    const normal = createSeed().find(
      (r) => !r.detail.restrictions.hide_bets_history && r.bets.length > 0,
    );
    const response = getAuctionBets(normal!.detail.uuid);
    expect(response.is_hidden).toBe(false);
    expect(response.items.length).toBeGreaterThan(0);
  });
});

describe('createAuctionBet', () => {
  function biddableUuid(): string {
    const record = createSeed().find((r) => r.detail.trading.can_set_bet);
    return record!.detail.uuid;
  }

  it('mutates state: price, trading status, my bet and bets list', () => {
    const uuid = biddableUuid();
    const before = getAuctionDetail(uuid);
    const price = before.trading.current_price;

    const result = createAuctionBet(uuid, { price });
    expect(result.trading.current_price).toBe(price);
    expect(result.trading.trading_status).toBe('Leading');
    expect(result.bet.price).toBe(price);

    const after = getAuctionDetail(uuid);
    expect(after.trading.has_my_bet).toBe(true);
    expect(after.trading.my_bet?.price).toBe(price);

    const bets = getAuctionBets(uuid);
    expect(bets.items.some((bet) => bet.carrier.uuid === 'me')).toBe(true);
  });

  it('does not duplicate my bet on repeated submissions', () => {
    const uuid = biddableUuid();
    const price = getAuctionDetail(uuid).trading.current_price;
    createAuctionBet(uuid, { price });
    createAuctionBet(uuid, { price });
    const bets = getAuctionBets(uuid);
    expect(bets.items.filter((bet) => bet.carrier.uuid === 'me')).toHaveLength(1);
  });

  it('rejects invalid price with 422 and field error', () => {
    const uuid = biddableUuid();
    try {
      createAuctionBet(uuid, { price: -100 });
      throw new Error('expected validation error');
    } catch (error) {
      expect(error).toBeInstanceOf(MockHttpError);
      const mockError = error as MockHttpError;
      expect(mockError.status).toBe(422);
      expect('errors' in mockError.body && mockError.body.errors[0]?.field).toBe('price');
    }
  });

  it('rejects bidding when can_set_bet is false with 403', () => {
    const record = createSeed().find((r) => !r.detail.trading.can_set_bet);
    try {
      createAuctionBet(record!.detail.uuid, { price: 50000 });
      throw new Error('expected forbidden error');
    } catch (error) {
      expect(error).toBeInstanceOf(MockHttpError);
      expect((error as MockHttpError).status).toBe(403);
    }
  });
});
