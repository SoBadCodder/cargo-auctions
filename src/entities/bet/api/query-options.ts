import { queryOptions } from '@tanstack/react-query';

import { fetchAuctionBets } from './fetchers';
import { betKeys } from './query-keys';

export function auctionBetsOptions(auctionUuid: string) {
  return queryOptions({
    queryKey: betKeys.list(auctionUuid),
    queryFn: () => fetchAuctionBets(auctionUuid),
  });
}
