import { describe, expect, it, beforeEach } from 'vitest';
import type {
  AuctionDetailDto,
  AuctionListResponseDto,
  BetsResponseDto,
} from '@/shared/api/contracts';
import { resetDb } from '@/shared/mocks/db';
import { createSeed } from '@/shared/mocks/db/seed';
import { parseAuctionsSearch } from '@/features/auctions-filter';
import { mapAuctionDetail } from '@/entities/auction';

const API = 'http://localhost/api';
const post = (p: string, b: unknown) =>
  fetch(`${API}${p}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(b),
  });

beforeEach(() => resetDb());

describe('acceptance: список', () => {
  it('пагинация листается до конца и метаданные согласованы', async () => {
    const first = (await (
      await post('/auctions/list', { pagination: { page: 1, page_size: 9 } })
    ).json()) as AuctionListResponseDto;
    expect(first.meta.total_pages).toBe(4);
    const last = (await (
      await post('/auctions/list', { pagination: { page: 4, page_size: 9 } })
    ).json()) as AuctionListResponseDto;
    expect(last.items.length).toBe(36 - 9 * 3);
  });

  it('все 10 фильтров ТЗ применяются одновременно без падения', async () => {
    const res = await post('/auctions/list', {
      pagination: { page: 1, page_size: 20 },
      filters: {
        cargo_num: 'A-10',
        status: 'Trading',
        statuses: ['Trading', 'Active'],
        auc_type: 'Down',
        load_city: 'msk',
        unload_city: 'nn',
        load_date_from: '2026-03-01',
        load_date_to: '2026-05-01',
        is_available: true,
        is_bidder: false,
        price_from: 1,
        price_to: 10_000_000,
      },
    });
    expect(res.status).toBe(200);
  });

  it('кривой URL-параметр даёт fallback, а не краш', () => {
    const s = parseAuctionsSearch({
      page: 'abc',
      status: 'XXX',
      price_from: -5,
      statuses: 'notarray',
    });
    expect(s).toEqual({ page: 1 });
  });

  it('primary action покрывает все 4 ветки на реальном сиде', () => {
    const kinds = new Set(createSeed().map((r) => mapAuctionDetail(r.detail).primaryAction.kind));
    expect(kinds).toEqual(new Set(['make', 'edit', 'view', 'disabled']));
  });
});

describe('acceptance: деталка и ограничения DTO', () => {
  it('hide_points_address_and_contacts скрывает контакты и адреса', () => {
    const r = createSeed().find((x) => x.detail.restrictions.hide_points_address_and_contacts)!;
    const vm = mapAuctionDetail(r.detail);
    expect(vm.contacts).toBeNull();
    expect(vm.route.every((p) => p.address === 'Адрес скрыт')).toBe(true);
  });

  it('no_view_cargo_price маскирует все цены', () => {
    const r = createSeed().find((x) => x.detail.restrictions.no_view_cargo_price)!;
    const vm = mapAuctionDetail(r.detail);
    expect(vm.trading.currentPrice).toBe('Цена скрыта');
    expect(vm.trading.bidStep).toBe('Цена скрыта');
  });

  it('404 для неизвестного uuid', async () => {
    expect((await fetch(`${API}/auctions/nope`)).status).toBe(404);
  });
});

describe('acceptance: ставки', () => {
  it('hide_bets_history: пустые items + участники', async () => {
    const r = createSeed().find((x) => x.detail.restrictions.hide_bets_history)!;
    const bets = (await (
      await fetch(`${API}/auctions/${r.detail.uuid}/bets`)
    ).json()) as BetsResponseDto;
    expect(bets.is_hidden).toBe(true);
    expect(bets.items).toHaveLength(0);
  });

  it('есть аукцион с отменённой ставкой и причиной', () => {
    const r = createSeed().find((x) => x.bets.some((b) => b.is_canceled));
    expect(r?.bets.find((b) => b.is_canceled)?.cancel_reason).toBeTruthy();
  });

  it('полный цикл: ставка → инвалидация данных (цена/статус/список/place)', async () => {
    const r = createSeed().find(
      (x) => x.detail.trading.can_set_bet && !x.detail.restrictions.hide_bets_history,
    )!;
    const uuid = r.detail.uuid;
    const before = (await (await fetch(`${API}/auctions/${uuid}`)).json()) as AuctionDetailDto;
    const price = before.trading.available_price;
    const created = await post(`/auctions/${uuid}/bets`, { price });
    expect(created.status).toBe(201);
    const after = (await (await fetch(`${API}/auctions/${uuid}`)).json()) as AuctionDetailDto;
    expect(after.trading.current_price).toBe(price);
    expect(after.trading.trading_status).toBe('Leading');
    expect(after.trading.my_bet?.place).toBeGreaterThan(0);
    const bets = (await (await fetch(`${API}/auctions/${uuid}/bets`)).json()) as BetsResponseDto;
    expect(bets.items.some((b) => b.carrier.uuid === 'me')).toBe(true);
  });

  it('403 при can_set_bet=false, 422 при кривой цене', async () => {
    const closed = createSeed().find((x) => !x.detail.trading.can_set_bet)!;
    expect((await post(`/auctions/${closed.detail.uuid}/bets`, { price: 1000 })).status).toBe(403);
    const open = createSeed().find((x) => x.detail.trading.can_set_bet)!;
    expect((await post(`/auctions/${open.detail.uuid}/bets`, { price: -1 })).status).toBe(422);
  });
});
