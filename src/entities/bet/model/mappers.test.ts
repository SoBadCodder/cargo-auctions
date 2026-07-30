import { describe, expect, it } from 'vitest';

import type { BetDto, BetsResponseDto } from '@/shared/api/contracts';
import { EMPTY_VALUE } from '@/shared/lib/format';

import { mapBet, mapBetsResponse } from './mappers';

function makeBetDto(overrides: Partial<BetDto> = {}): BetDto {
  return {
    uuid: 'b-1',
    carrier: { uuid: 'c-1', name: 'ООО Перевозчик', rating: 4.75 },
    place: 1,
    price_with_vat: 120000,
    price_without_vat: 100000,
    vat: 'With',
    is_winner: true,
    is_canceled: false,
    cancel_reason: null,
    created_at: '2026-03-08T14:30:00Z',
    ...overrides,
  };
}

describe('mapBet', () => {
  it('maps vat prices and label', () => {
    const vm = mapBet(makeBetDto());
    expect(vm.priceWithVat).toContain('120');
    expect(vm.priceWithoutVat).toContain('100');
    expect(vm.vatLabel).toBe('с НДС');
  });

  it('rounds carrier rating and falls back to dash', () => {
    expect(mapBet(makeBetDto()).carrierRating).toBe('4.8');
    expect(
      mapBet(makeBetDto({ carrier: { uuid: 'c', name: 'X', rating: null } })).carrierRating,
    ).toBe(EMPTY_VALUE);
  });

  it('exposes cancel reason only for canceled bets', () => {
    expect(mapBet(makeBetDto({ is_canceled: false, cancel_reason: 'ignored' })).cancelReason).toBe(
      null,
    );
    const canceled = mapBet(makeBetDto({ is_canceled: true, cancel_reason: 'Отозвана' }));
    expect(canceled.isCanceled).toBe(true);
    expect(canceled.cancelReason).toBe('Отозвана');
  });
});

describe('mapBetsResponse', () => {
  function makeResponse(overrides: Partial<BetsResponseDto> = {}): BetsResponseDto {
    return { items: [makeBetDto()], participants_count: 3, is_hidden: false, ...overrides };
  }

  it('maps list with participants count', () => {
    const vm = mapBetsResponse(makeResponse());
    expect(vm.items).toHaveLength(1);
    expect(vm.participantsCount).toBe(3);
    expect(vm.isEmpty).toBe(false);
  });

  it('flags empty state when no bets and not hidden', () => {
    const vm = mapBetsResponse(makeResponse({ items: [], participants_count: 0 }));
    expect(vm.isEmpty).toBe(true);
  });

  it('is not empty when hidden even with no items', () => {
    const vm = mapBetsResponse(makeResponse({ items: [], is_hidden: true }));
    expect(vm.isHidden).toBe(true);
    expect(vm.isEmpty).toBe(false);
  });
});
