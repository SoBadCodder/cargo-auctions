import type { AuctionListRequestDto } from '@/shared/api/contracts';
import { buildAuctionListRequest } from '@/entities/auction';

import { PAGE_SIZE, type AuctionsSearch } from './search-schema';

export function searchToListRequest(search: AuctionsSearch): AuctionListRequestDto {
  const { page, ...filters } = search;
  return buildAuctionListRequest(filters, page, PAGE_SIZE);
}
