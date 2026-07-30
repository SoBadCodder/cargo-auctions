import { describe, expect, it } from 'vitest';

import type { AuctionListItemDto } from '@/shared/api/contracts';

import { mapAuctionCard } from './mappers';
import { resolvePrimaryAction } from './primary-action';

describe('resolvePrimaryAction', () => {
  it('returns "make" when bidding allowed and no bet yet', () => {
    const action = resolvePrimaryAction({ canSetBet: true, hasMyBet: false, canViewBets: true });
    expect(action).toEqual({ kind: 'make', label: 'Сделать ставку', disabled: false });
  });

  it('returns "edit" when bidding allowed and bet exists', () => {
    const action = resolvePrimaryAction({ canSetBet: true, hasMyBet: true, canViewBets: true });
    expect(action.kind).toBe('edit');
    expect(action.disabled).toBe(false);
  });

  it('returns "view" when bidding not allowed but bets visible', () => {
    const action = resolvePrimaryAction({ canSetBet: false, hasMyBet: false, canViewBets: true });
    expect(action.kind).toBe('view');
    expect(action.disabled).toBe(false);
  });

  it('returns "disabled" when bidding not allowed and bets not visible', () => {
    const action = resolvePrimaryAction({ canSetBet: false, hasMyBet: false, canViewBets: false });
    expect(action).toEqual({ kind: 'disabled', label: 'Недоступно', disabled: true });
  });
});

function makeCardDto(overrides: Partial<AuctionListItemDto> = {}): AuctionListItemDto {
  return {
    uuid: 'a-1',
    cargo_num: 'A-100',
    auc_type: 'Down',
    status: 'Trading',
    trading_status: 'Leading',
    load_city: { id: 'msk', name: 'Москва' },
    unload_city: { id: 'spb', name: 'Санкт-Петербург' },
    load_date: '2026-03-08',
    unload_date: '2026-03-10',
    cargo: { name: 'Металлопрокат', weight_kg: 20000, volume_m3: 82, body_type: 'Tent' },
    currency: 'RUB',
    current_price: 120000,
    bid_step: 1000,
    price_per_km: 45,
    is_available: true,
    has_my_bet: false,
    can_set_bet: true,
    ...overrides,
  };
}

describe('mapAuctionCard', () => {
  it('maps enums to russian labels and colors', () => {
    const vm = mapAuctionCard(makeCardDto());
    expect(vm.aucTypeLabel).toBe('На понижение');
    expect(vm.statusLabel).toBe('Идут торги');
    expect(vm.statusColor).toBe('success');
    expect(vm.tradingStatusLabel).toBe('Лидируете');
    expect(vm.tradingStatusColor).toBe('success');
    expect(vm.bodyTypeLabel).toBe('Тент');
  });

  it('builds route and formatted values', () => {
    const vm = mapAuctionCard(makeCardDto());
    expect(vm.routeFrom).toBe('Москва');
    expect(vm.routeTo).toBe('Санкт-Петербург');
    expect(vm.loadDate).toBe('08.03');
    expect(vm.cargoWeight).toBe('20 т');
    expect(vm.cargoVolume).toBe('82 м³');
  });

  it('propagates has_my_bet flag', () => {
    expect(mapAuctionCard(makeCardDto({ has_my_bet: true, can_set_bet: true })).hasMyBet).toBe(
      true,
    );
    expect(mapAuctionCard(makeCardDto({ has_my_bet: false })).hasMyBet).toBe(false);
  });

  it('derives disabled action for canceled non-biddable auction', () => {
    const vm = mapAuctionCard(makeCardDto({ status: 'Canceled', can_set_bet: false }));
    expect(vm.primaryAction.kind).toBe('disabled');
  });

  it('derives view action for active non-biddable auction', () => {
    const vm = mapAuctionCard(makeCardDto({ status: 'Active', can_set_bet: false }));
    expect(vm.primaryAction.kind).toBe('view');
  });
});
