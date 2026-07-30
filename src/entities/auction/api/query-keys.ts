import type { AuctionListRequestDto } from '@/shared/api/contracts';

export const auctionKeys = {
  all: ['auctions'] as const,
  lists: () => [...auctionKeys.all, 'list'] as const,
  list: (request: AuctionListRequestDto) => [...auctionKeys.lists(), request] as const,
  details: () => [...auctionKeys.all, 'detail'] as const,
  detail: (uuid: string) => [...auctionKeys.details(), uuid] as const,
  bets: (uuid: string) => [...auctionKeys.all, 'bets', uuid] as const,
};
