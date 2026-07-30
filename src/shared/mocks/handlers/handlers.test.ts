import { beforeEach, describe, expect, it } from 'vitest';

import type {
  AuctionDetailDto,
  AuctionListResponseDto,
  BetsResponseDto,
} from '@/shared/api/contracts';

import { resetDb } from '../db';
import { createSeed } from '../db/seed';

const ORIGIN = 'http://localhost/api';

beforeEach(() => {
  resetDb();
});

function postJson(path: string, body: unknown): Promise<Response> {
  return fetch(`${ORIGIN}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

function biddableUuid(): string {
  return createSeed().find((r) => r.detail.trading.can_set_bet)!.detail.uuid;
}

describe('auctions handlers', () => {
  it('POST /auctions/list returns paginated payload', async () => {
    const response = await postJson('/auctions/list', { pagination: { page: 1, page_size: 5 } });
    expect(response.status).toBe(200);
    const data = (await response.json()) as AuctionListResponseDto;
    expect(data.items).toHaveLength(5);
    expect(data.meta.total_items).toBe(36);
  });

  it('GET /auctions/{uuid} returns detail, 404 for unknown', async () => {
    const ok = await fetch(`${ORIGIN}/auctions/auc-0000`);
    expect(ok.status).toBe(200);

    const missing = await fetch(`${ORIGIN}/auctions/does-not-exist`);
    expect(missing.status).toBe(404);
  });

  it('GET /dictionaries/cities returns items', async () => {
    const response = await fetch(`${ORIGIN}/dictionaries/cities`);
    const data = (await response.json()) as { items: unknown[] };
    expect(data.items.length).toBeGreaterThan(0);
  });

  it('POST bet persists across requests (stateful mutation)', async () => {
    const uuid = biddableUuid();
    const detail = (await (await fetch(`${ORIGIN}/auctions/${uuid}`)).json()) as AuctionDetailDto;
    const price = detail.trading.current_price;

    const created = await postJson(`/auctions/${uuid}/bets`, { price });
    expect(created.status).toBe(201);

    const bets = (await (await fetch(`${ORIGIN}/auctions/${uuid}/bets`)).json()) as BetsResponseDto;
    expect(bets.items.some((bet) => bet.carrier.uuid === 'me')).toBe(true);

    const after = (await (await fetch(`${ORIGIN}/auctions/${uuid}`)).json()) as AuctionDetailDto;
    expect(after.trading.has_my_bet).toBe(true);
    expect(after.trading.current_price).toBe(price);
  });

  it('POST bet returns 422 for invalid price', async () => {
    const response = await postJson(`/auctions/${biddableUuid()}/bets`, { price: -1 });
    expect(response.status).toBe(422);
    const body = (await response.json()) as { errors: { field: string }[] };
    expect(body.errors[0]?.field).toBe('price');
  });

  it('POST bet returns 403 when bidding is not allowed', async () => {
    const uuid = createSeed().find((r) => !r.detail.trading.can_set_bet)!.detail.uuid;
    const response = await postJson(`/auctions/${uuid}/bets`, { price: 50000 });
    expect(response.status).toBe(403);
  });
});
