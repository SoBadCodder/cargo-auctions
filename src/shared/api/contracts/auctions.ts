import type {
  AuctionStatus,
  AuctionType,
  BodyType,
  CityDto,
  PageMetaDto,
  PaginationRequestDto,
  PaymentType,
  RoutePointKind,
  SortOrder,
  TradingStatus,
  VatType,
} from './common';

export interface CargoDto {
  name: string;
  weight_kg: number;
  volume_m3: number;
  body_type: BodyType;
}

export interface VehicleRequirementsDto {
  body_types: BodyType[];
  min_capacity_kg: number | null;
  temperature_mode: string | null;
  loading_type: string | null;
  adr: boolean;
}

export interface RoutePointDto {
  order: number;
  kind: RoutePointKind;
  city: CityDto;
  address: string | null;
  lat: number | null;
  lng: number | null;
  date: string | null;
}

export interface OrganizerDto {
  uuid: string;
  name: string;
  inn: string | null;
  rating: number | null;
}

export interface ContactsDto {
  person: string | null;
  phone: string | null;
  email: string | null;
}

export interface PaymentDto {
  type: PaymentType;
  vat: VatType;
  deferral_days: number | null;
  prepay_percent: number | null;
}

export interface MyBetDto {
  uuid: string;
  price: number;
  place: number;
  trading_status: TradingStatus;
  created_at: string;
}

export interface TradingDto {
  auc_type: AuctionType;
  status: AuctionStatus;
  trading_status: TradingStatus;
  currency: string;
  current_price: number;
  available_price: number;
  start_price: number;
  price_per_km: number | null;
  min_price: number | null;
  max_price: number | null;
  bid_step: number | null;
  can_set_bet: boolean;
  has_my_bet: boolean;
  my_bet: MyBetDto | null;
}

export interface AuctionRestrictionsDto {
  can_set_bet: boolean;
  hide_bets_history: boolean;
  hide_points_address_and_contacts: boolean;
  no_view_cargo_price: boolean;
}

export interface AuctionListItemDto {
  uuid: string;
  cargo_num: string;
  auc_type: AuctionType;
  status: AuctionStatus;
  trading_status: TradingStatus;
  load_city: CityDto;
  unload_city: CityDto;
  load_date: string;
  unload_date: string;
  cargo: CargoDto;
  currency: string;
  current_price: number;
  bid_step: number | null;
  price_per_km: number | null;
  is_available: boolean;
  has_my_bet: boolean;
  can_set_bet: boolean;
}

export interface AuctionDetailDto {
  uuid: string;
  cargo_num: string;
  organizer: OrganizerDto;
  contacts: ContactsDto | null;
  route: RoutePointDto[];
  cargo: CargoDto;
  vehicle_requirements: VehicleRequirementsDto;
  payment: PaymentDto;
  trading: TradingDto;
  restrictions: AuctionRestrictionsDto;
  created_at: string;
}

export interface AuctionListFiltersDto {
  cargo_num?: string | null;
  status?: AuctionStatus | null;
  statuses?: AuctionStatus[] | null;
  auc_type?: AuctionType | null;
  load_city?: string | null;
  unload_city?: string | null;
  load_date_from?: string | null;
  load_date_to?: string | null;
  is_available?: boolean | null;
  is_bidder?: boolean | null;
  price_from?: number | null;
  price_to?: number | null;
}

export interface AuctionListSortDto {
  field: 'load_date' | 'current_price' | 'created_at';
  order: SortOrder;
}

export interface AuctionListRequestDto {
  filters?: AuctionListFiltersDto;
  pagination: PaginationRequestDto;
  sort?: AuctionListSortDto | null;
}

export interface AuctionListResponseDto {
  items: AuctionListItemDto[];
  meta: PageMetaDto;
}
