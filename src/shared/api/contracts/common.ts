export const auctionTypes = ['Request', 'Up', 'Down', 'FixPrice'] as const;
export type AuctionType = (typeof auctionTypes)[number];

export const auctionStatuses = ['Draft', 'Active', 'Trading', 'Finished', 'Canceled'] as const;
export type AuctionStatus = (typeof auctionStatuses)[number];

export const tradingStatuses = ['NoBid', 'Leading', 'Losing', 'Winner', 'Lost'] as const;
export type TradingStatus = (typeof tradingStatuses)[number];

export const bodyTypes = [
  'Tent',
  'Refrigerator',
  'Isotherm',
  'Container',
  'Flatbed',
  'Tanker',
] as const;
export type BodyType = (typeof bodyTypes)[number];

export const vatTypes = ['With', 'Without'] as const;
export type VatType = (typeof vatTypes)[number];

export const paymentTypes = ['Prepay', 'Deferred', 'OnUnload'] as const;
export type PaymentType = (typeof paymentTypes)[number];

export const routePointKinds = ['Load', 'Unload'] as const;
export type RoutePointKind = (typeof routePointKinds)[number];

export const sortOrders = ['asc', 'desc'] as const;
export type SortOrder = (typeof sortOrders)[number];

export interface CityDto {
  id: string;
  name: string;
}

export interface ApiErrorDto {
  code: string;
  message: string;
}

export interface ValidationErrorItemDto {
  field: string;
  message: string;
  code: string | null;
}

export interface ValidationErrorDto {
  code: string;
  message: string;
  errors: ValidationErrorItemDto[];
}

export interface PaginationRequestDto {
  page: number;
  page_size: number;
}

export interface PageMetaDto {
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
}
