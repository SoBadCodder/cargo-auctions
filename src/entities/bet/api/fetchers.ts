import type {
  BetsResponseDto,
  CreateBetRequestDto,
  CreateBetResponseDto,
} from '@/shared/api/contracts';
import { httpClient } from '@/shared/api/http-client';

export function fetchAuctionBets(auctionUuid: string): Promise<BetsResponseDto> {
  return httpClient.get<BetsResponseDto>(`/auctions/${auctionUuid}/bets`);
}

export function createAuctionBet(
  auctionUuid: string,
  request: CreateBetRequestDto,
): Promise<CreateBetResponseDto> {
  return httpClient.post<CreateBetResponseDto>(`/auctions/${auctionUuid}/bets`, request);
}
