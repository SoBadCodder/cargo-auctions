import { queryOptions } from '@tanstack/react-query';

import type { AuctionListRequestDto } from '@/shared/api/contracts';

import { fetchAuctionDetail, fetchAuctionsList } from './fetchers';
import { auctionKeys } from './query-keys';

export function auctionsListOptions(request: AuctionListRequestDto) {
  return queryOptions({
    queryKey: auctionKeys.list(request),
    queryFn: () => fetchAuctionsList(request),
  });
}

export function auctionDetailOptions(uuid: string) {
  return queryOptions({
    queryKey: auctionKeys.detail(uuid),
    queryFn: () => fetchAuctionDetail(uuid),
  });
}
