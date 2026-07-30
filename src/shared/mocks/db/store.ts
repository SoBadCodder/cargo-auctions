import type {
  AuctionDetailDto,
  AuctionListFiltersDto,
  AuctionListItemDto,
  AuctionListRequestDto,
  AuctionListResponseDto,
  BetsResponseDto,
  CityDto,
  CreateBetRequestDto,
  CreateBetResponseDto,
} from '@/shared/api/contracts';
import { validateBetPrice } from '@/shared/lib/validate-bet-price';

import { cities } from './cities';
import { currentCarrier } from './carriers';
import { forbidden, notFound, validationError } from './errors';
import { assignPlaces } from './places';
import { createSeed } from './seed';
import type { AuctionRecord } from './types';

let auctions: AuctionRecord[] = createSeed();

export function resetDb(): void {
  auctions = createSeed();
}

export function listCities(): CityDto[] {
  return cities;
}

function matchesFilters(record: AuctionRecord, filters: AuctionListFiltersDto): boolean {
  const { trading, cargo_num } = record.detail;

  if (filters.cargo_num && !cargo_num.toLowerCase().includes(filters.cargo_num.toLowerCase())) {
    return false;
  }
  if (filters.status && trading.status !== filters.status) return false;
  if (
    filters.statuses &&
    filters.statuses.length > 0 &&
    !filters.statuses.includes(trading.status)
  ) {
    return false;
  }
  if (filters.auc_type && trading.auc_type !== filters.auc_type) return false;
  if (filters.load_city && record.loadCityId !== filters.load_city) return false;
  if (filters.unload_city && record.unloadCityId !== filters.unload_city) return false;
  if (filters.load_date_from && record.loadDate < filters.load_date_from) return false;
  if (filters.load_date_to && record.loadDate > filters.load_date_to) return false;
  if (typeof filters.is_available === 'boolean' && record.isAvailable !== filters.is_available) {
    return false;
  }
  if (typeof filters.is_bidder === 'boolean' && trading.has_my_bet !== filters.is_bidder) {
    return false;
  }
  if (typeof filters.price_from === 'number' && trading.current_price < filters.price_from) {
    return false;
  }
  if (typeof filters.price_to === 'number' && trading.current_price > filters.price_to)
    return false;

  return true;
}

function sortRecords(
  records: AuctionRecord[],
  sort: AuctionListRequestDto['sort'],
): AuctionRecord[] {
  const sorted = [...records];
  if (!sort) {
    return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const direction = sort.order === 'asc' ? 1 : -1;
  return sorted.sort((a, b) => {
    if (sort.field === 'current_price') {
      return (a.detail.trading.current_price - b.detail.trading.current_price) * direction;
    }
    const left = sort.field === 'load_date' ? a.loadDate : a.createdAt;
    const right = sort.field === 'load_date' ? b.loadDate : b.createdAt;
    return left.localeCompare(right) * direction;
  });
}

function deriveListItem(record: AuctionRecord): AuctionListItemDto {
  const { detail } = record;
  const { trading, route } = detail;
  const loadCity = route[0]?.city ?? { id: record.loadCityId, name: record.loadCityId };
  const unloadCity = route[route.length - 1]?.city ?? {
    id: record.unloadCityId,
    name: record.unloadCityId,
  };

  return {
    uuid: detail.uuid,
    cargo_num: detail.cargo_num,
    auc_type: trading.auc_type,
    status: trading.status,
    trading_status: trading.trading_status,
    load_city: loadCity,
    unload_city: unloadCity,
    load_date: record.loadDate,
    unload_date: record.unloadDate,
    cargo: detail.cargo,
    currency: trading.currency,
    current_price: trading.current_price,
    bid_step: trading.bid_step,
    price_per_km: trading.price_per_km,
    is_available: record.isAvailable,
    has_my_bet: trading.has_my_bet,
    can_set_bet: trading.can_set_bet,
  };
}

export function listAuctions(request: AuctionListRequestDto): AuctionListResponseDto {
  const filters = request.filters ?? {};
  const filtered = auctions.filter((record) => matchesFilters(record, filters));
  const sorted = sortRecords(filtered, request.sort ?? null);

  const { page, page_size } = request.pagination;
  const start = (page - 1) * page_size;
  const pageRecords = sorted.slice(start, start + page_size);

  return {
    items: pageRecords.map(deriveListItem),
    meta: {
      page,
      page_size,
      total_items: filtered.length,
      total_pages: Math.max(1, Math.ceil(filtered.length / page_size)),
    },
  };
}

function findRecord(uuid: string): AuctionRecord {
  const record = auctions.find((item) => item.detail.uuid === uuid);
  if (!record) throw notFound();
  return record;
}

export function getAuctionDetail(uuid: string): AuctionDetailDto {
  return findRecord(uuid).detail;
}

function countParticipants(record: AuctionRecord): number {
  return new Set(record.bets.filter((bet) => !bet.is_canceled).map((bet) => bet.carrier.uuid)).size;
}

export function getAuctionBets(uuid: string): BetsResponseDto {
  const record = findRecord(uuid);
  if (record.detail.restrictions.hide_bets_history) {
    return { items: [], participants_count: countParticipants(record), is_hidden: true };
  }
  return {
    items: record.bets,
    participants_count: countParticipants(record),
    is_hidden: false,
  };
}

function nextAvailablePrice(price: number, record: AuctionRecord): number {
  const { auc_type, bid_step, min_price, max_price } = record.detail.trading;
  if (bid_step === null) return price;
  const raw = auc_type === 'Down' ? price - bid_step : auc_type === 'Up' ? price + bid_step : price;
  const lower = min_price ?? 0;
  const upper = max_price ?? Number.MAX_SAFE_INTEGER;
  return Math.min(Math.max(raw, lower), upper);
}

export function createAuctionBet(uuid: string, request: CreateBetRequestDto): CreateBetResponseDto {
  const record = findRecord(uuid);
  const { trading } = record.detail;

  if (!trading.can_set_bet) throw forbidden();

  const error = validateBetPrice(request.price, {
    minPrice: trading.min_price,
    maxPrice: trading.max_price,
    bidStep: trading.bid_step,
  });
  if (error) {
    throw validationError([{ field: 'price', message: error.message, code: error.code }]);
  }

  const createdAt = new Date().toISOString();
  const net = request.price;
  const vat = request.vat ?? 'With';

  record.bets = record.bets.filter((bet) => bet.carrier.uuid !== currentCarrier.uuid);
  record.bets.push({
    uuid: `bet-${uuid}-me`,
    carrier: currentCarrier,
    place: 0,
    price_with_vat: Math.round(net * 1.2),
    price_without_vat: net,
    vat,
    is_winner: false,
    is_canceled: false,
    cancel_reason: null,
    created_at: createdAt,
  });
  record.bets = assignPlaces(record.bets, trading.auc_type, trading.status === 'Finished');

  const myBet = record.bets.find((bet) => bet.carrier.uuid === currentCarrier.uuid);
  const place = myBet?.place ?? 1;

  trading.current_price = net;
  trading.available_price = nextAvailablePrice(net, record);
  trading.trading_status = 'Leading';
  trading.has_my_bet = true;
  trading.my_bet = {
    uuid: `bet-${uuid}-me`,
    price: net,
    place,
    trading_status: 'Leading',
    created_at: createdAt,
  };

  return { bet: trading.my_bet, trading };
}
