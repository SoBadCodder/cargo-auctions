import type {
  AuctionDetailDto,
  AuctionListRequestDto,
  AuctionListResponseDto,
} from '@/shared/api/contracts';
import { httpClient } from '@/shared/api/http-client';

export function fetchAuctionsList(request: AuctionListRequestDto): Promise<AuctionListResponseDto> {
  return httpClient.post<AuctionListResponseDto>('/auctions/list', request);
}

export function fetchAuctionDetail(uuid: string): Promise<AuctionDetailDto> {
  return httpClient.get<AuctionDetailDto>(`/auctions/${uuid}`);
}
