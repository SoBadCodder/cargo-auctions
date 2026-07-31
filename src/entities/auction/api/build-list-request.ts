import type { AuctionListFiltersDto, AuctionListRequestDto } from '@/shared/api/contracts';

function isMeaningful(value: unknown): boolean {
  if (value === undefined || value === null) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

export function cleanFilters(filters: Record<string, unknown>): AuctionListFiltersDto {
  const result: AuctionListFiltersDto = {};
  for (const [key, value] of Object.entries(filters)) {
    if (isMeaningful(value)) {
      Reflect.set(result, key, value);
    }
  }
  return result;
}

export function buildAuctionListRequest(
  filters: Record<string, unknown>,
  page: number,
  pageSize: number,
): AuctionListRequestDto {
  const cleaned = cleanFilters(filters);
  const request: AuctionListRequestDto = {
    pagination: { page, page_size: pageSize },
  };
  if (Object.keys(cleaned).length > 0) {
    request.filters = cleaned;
  }
  return request;
}
