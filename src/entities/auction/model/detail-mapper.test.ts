import { describe, expect, it } from 'vitest';

import type { AuctionDetailDto } from '@/shared/api/contracts';

import { mapAuctionDetail } from './detail-mapper';

function makeDetailDto(overrides: Partial<AuctionDetailDto> = {}): AuctionDetailDto {
  return {
    uuid: 'auc-1',
    cargo_num: 'A-100',
    organizer: { uuid: 'org-1', name: 'ООО Ромашка', inn: '7700000000', rating: 4.6 },
    contacts: { person: 'Иван', phone: '+7 900', email: 'a@b.c' },
    route: [
      {
        order: 2,
        kind: 'Unload',
        city: { id: 'spb', name: 'Санкт-Петербург' },
        address: 'ул. Складская, 1',
        lat: null,
        lng: null,
        date: '2026-03-10T10:00:00Z',
      },
      {
        order: 1,
        kind: 'Load',
        city: { id: 'msk', name: 'Москва' },
        address: 'ул. Промышленная, 2',
        lat: null,
        lng: null,
        date: '2026-03-08T09:00:00Z',
      },
    ],
    cargo: { name: 'Металл', weight_kg: 20000, volume_m3: 82, body_type: 'Tent' },
    vehicle_requirements: {
      body_types: ['Tent', 'Container'],
      min_capacity_kg: 20000,
      temperature_mode: null,
      loading_type: 'Задняя',
      adr: false,
    },
    payment: { type: 'Deferred', vat: 'With', deferral_days: 14, prepay_percent: null },
    trading: {
      auc_type: 'Down',
      status: 'Trading',
      trading_status: 'Leading',
      currency: 'RUB',
      current_price: 120000,
      available_price: 119500,
      start_price: 125000,
      price_per_km: 45,
      min_price: 100000,
      max_price: 130000,
      bid_step: 500,
      can_set_bet: true,
      has_my_bet: true,
      my_bet: {
        uuid: 'b1',
        price: 120000,
        place: 1,
        trading_status: 'Leading',
        created_at: '2026-03-08T18:00:00Z',
      },
    },
    restrictions: {
      can_set_bet: true,
      hide_bets_history: false,
      hide_points_address_and_contacts: false,
      no_view_cargo_price: false,
    },
    created_at: '2026-03-01T08:00:00Z',
    ...overrides,
  };
}

describe('mapAuctionDetail', () => {
  it('orders route points by order and labels kinds', () => {
    const vm = mapAuctionDetail(makeDetailDto());
    expect(vm.route.map((p) => p.order)).toEqual([1, 2]);
    expect(vm.route[0]?.kindLabel).toBe('Погрузка');
    expect(vm.route[0]?.cityName).toBe('Москва');
    expect(vm.route[1]?.kindLabel).toBe('Выгрузка');
  });

  it('exposes contacts and addresses when not restricted', () => {
    const vm = mapAuctionDetail(makeDetailDto());
    expect(vm.contactsHidden).toBe(false);
    expect(vm.contacts?.person).toBe('Иван');
    expect(vm.route[0]?.address).toContain('Промышленная');
  });

  it('hides contacts and addresses when hide_points_address_and_contacts', () => {
    const vm = mapAuctionDetail(
      makeDetailDto({
        restrictions: {
          can_set_bet: true,
          hide_bets_history: false,
          hide_points_address_and_contacts: true,
          no_view_cargo_price: false,
        },
      }),
    );
    expect(vm.contactsHidden).toBe(true);
    expect(vm.contacts).toBeNull();
    expect(vm.route[0]?.address).toBe('Адрес скрыт');
  });

  it('masks prices when no_view_cargo_price', () => {
    const vm = mapAuctionDetail(
      makeDetailDto({
        restrictions: {
          can_set_bet: true,
          hide_bets_history: false,
          hide_points_address_and_contacts: false,
          no_view_cargo_price: true,
        },
      }),
    );
    expect(vm.priceHidden).toBe(true);
    expect(vm.trading.currentPrice).toBe('Цена скрыта');
    expect(vm.trading.bidStep).toBe('Цена скрыта');
  });

  it('derives primary action from can_set_bet and bets visibility', () => {
    const editable = mapAuctionDetail(makeDetailDto());
    expect(editable.primaryAction.kind).toBe('edit');

    const view = mapAuctionDetail(
      makeDetailDto({
        restrictions: {
          can_set_bet: false,
          hide_bets_history: false,
          hide_points_address_and_contacts: false,
          no_view_cargo_price: false,
        },
      }),
    );
    expect(view.primaryAction.kind).toBe('view');

    const disabled = mapAuctionDetail(
      makeDetailDto({
        restrictions: {
          can_set_bet: false,
          hide_bets_history: true,
          hide_points_address_and_contacts: false,
          no_view_cargo_price: false,
        },
      }),
    );
    expect(disabled.primaryAction.kind).toBe('disabled');
  });

  it('maps my bet when present', () => {
    const vm = mapAuctionDetail(makeDetailDto());
    expect(vm.myBet?.place).toBe(1);
    expect(vm.myBet?.statusLabel).toBe('Лидируете');
  });
});
