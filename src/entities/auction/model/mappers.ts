import type { AuctionListItemDto } from '@/shared/api/contracts';
import {
  formatDayMonth,
  formatMoney,
  formatPricePerKm,
  formatVolume,
  formatWeight,
} from '@/shared/lib/format';

import {
  auctionStatusColors,
  auctionStatusLabels,
  auctionTypeLabels,
  bodyTypeLabels,
  tradingStatusColors,
  tradingStatusLabels,
} from './dictionaries';
import { resolvePrimaryAction } from './primary-action';
import type { AuctionCardVm } from './view-model';

function canViewBets(status: AuctionListItemDto['status']): boolean {
  return status !== 'Draft' && status !== 'Canceled';
}

export function mapAuctionCard(dto: AuctionListItemDto): AuctionCardVm {
  return {
    uuid: dto.uuid,
    cargoNum: dto.cargo_num,
    aucType: dto.auc_type,
    aucTypeLabel: auctionTypeLabels[dto.auc_type],
    status: dto.status,
    statusLabel: auctionStatusLabels[dto.status],
    statusColor: auctionStatusColors[dto.status],
    tradingStatus: dto.trading_status,
    tradingStatusLabel: tradingStatusLabels[dto.trading_status],
    tradingStatusColor: tradingStatusColors[dto.trading_status],
    routeFrom: dto.load_city.name,
    routeTo: dto.unload_city.name,
    loadDate: formatDayMonth(dto.load_date),
    unloadDate: formatDayMonth(dto.unload_date),
    cargoName: dto.cargo.name,
    cargoWeight: formatWeight(dto.cargo.weight_kg),
    cargoVolume: formatVolume(dto.cargo.volume_m3),
    bodyTypeLabel: bodyTypeLabels[dto.cargo.body_type],
    currentPrice: formatMoney(dto.current_price, dto.currency),
    pricePerKm: formatPricePerKm(dto.price_per_km),
    bidStep: formatMoney(dto.bid_step, dto.currency),
    hasMyBet: dto.has_my_bet,
    isAvailable: dto.is_available,
    primaryAction: resolvePrimaryAction({
      canSetBet: dto.can_set_bet,
      hasMyBet: dto.has_my_bet,
      canViewBets: canViewBets(dto.status),
    }),
  };
}
