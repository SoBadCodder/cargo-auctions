import type { BetDto, BetsResponseDto, VatType } from '@/shared/api/contracts';
import { EMPTY_VALUE, formatDateTime, formatMoney, formatText } from '@/shared/lib/format';

import type { BetsListVm, BetVm } from './view-model';

const vatLabels: Record<VatType, string> = {
  With: 'с НДС',
  Without: 'без НДС',
};

function formatRating(rating: number | null): string {
  return rating === null ? EMPTY_VALUE : rating.toFixed(1);
}

export function mapBet(dto: BetDto): BetVm {
  return {
    uuid: dto.uuid,
    place: dto.place,
    carrierName: formatText(dto.carrier.name),
    carrierRating: formatRating(dto.carrier.rating),
    priceWithVat: formatMoney(dto.price_with_vat),
    priceWithoutVat: formatMoney(dto.price_without_vat),
    vatLabel: vatLabels[dto.vat],
    isWinner: dto.is_winner,
    isCanceled: dto.is_canceled,
    cancelReason: dto.is_canceled ? dto.cancel_reason : null,
    createdAt: formatDateTime(dto.created_at),
  };
}

export function mapBetsResponse(dto: BetsResponseDto): BetsListVm {
  return {
    items: dto.items.map(mapBet),
    participantsCount: dto.participants_count,
    isHidden: dto.is_hidden,
    isEmpty: !dto.is_hidden && dto.items.length === 0,
  };
}
