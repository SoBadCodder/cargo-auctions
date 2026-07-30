import type { AuctionDetailDto, BetDto } from '@/shared/api/contracts';

export interface AuctionRecord {
  detail: AuctionDetailDto;
  bets: BetDto[];
  isAvailable: boolean;
  loadCityId: string;
  unloadCityId: string;
  loadDate: string;
  unloadDate: string;
  createdAt: string;
}
