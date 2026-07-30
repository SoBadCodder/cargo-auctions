import type { AuctionStatus, AuctionType, TradingStatus } from '@/shared/api/contracts';

import type { ChipColor } from './dictionaries';
import type { PrimaryAction } from './primary-action';

export interface AuctionCardVm {
  uuid: string;
  cargoNum: string;
  aucType: AuctionType;
  aucTypeLabel: string;
  status: AuctionStatus;
  statusLabel: string;
  statusColor: ChipColor;
  tradingStatus: TradingStatus;
  tradingStatusLabel: string;
  tradingStatusColor: ChipColor;
  routeFrom: string;
  routeTo: string;
  loadDate: string;
  unloadDate: string;
  cargoName: string;
  cargoWeight: string;
  cargoVolume: string;
  bodyTypeLabel: string;
  currentPrice: string;
  pricePerKm: string;
  bidStep: string;
  hasMyBet: boolean;
  isAvailable: boolean;
  primaryAction: PrimaryAction;
}
