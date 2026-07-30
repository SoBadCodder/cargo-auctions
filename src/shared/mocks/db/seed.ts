import type {
  AuctionDetailDto,
  AuctionStatus,
  AuctionType,
  BetDto,
  BodyType,
  PaymentType,
  RoutePointDto,
  TradingStatus,
  VatType,
} from '@/shared/api/contracts';

import { carrierAt, currentCarrier } from './carriers';
import { cityAt } from './cities';
import { assignPlaces } from './places';
import type { AuctionRecord } from './types';

const SEED_COUNT = 36;
const STEP = 500;
const BASE_DATE = Date.UTC(2026, 2, 1);
const DAY = 86_400_000;

const aucTypeCycle: AuctionType[] = ['Request', 'Up', 'Down', 'FixPrice'];
const statusCycle: AuctionStatus[] = [
  'Active',
  'Trading',
  'Trading',
  'Finished',
  'Canceled',
  'Draft',
];
const tradingStatusCycle: TradingStatus[] = ['NoBid', 'Leading', 'Losing', 'Winner', 'Lost'];
const bodyTypeCycle: BodyType[] = [
  'Tent',
  'Refrigerator',
  'Isotherm',
  'Container',
  'Flatbed',
  'Tanker',
];
const paymentTypeCycle: PaymentType[] = ['Prepay', 'Deferred', 'OnUnload'];
const vatCycle: VatType[] = ['With', 'Without'];
const cargoNames = [
  'Металлопрокат',
  'Продукты питания',
  'Стройматериалы',
  'Электроника',
  'Мебель',
  'Химия',
  'Одежда',
  'Автозапчасти',
  'Бумага',
  'Оборудование',
];
const organizerNames = [
  'ООО «Ромашка»',
  'АО «Северсталь-Логистика»',
  'ООО «ТоргСнаб»',
  'ПАО «АгроХолдинг»',
  'ООО «МегаСтрой»',
];

function pad(value: number): string {
  return value.toString().padStart(4, '0');
}

function isoDate(offsetDays: number): string {
  return new Date(BASE_DATE + offsetDays * DAY).toISOString().slice(0, 10);
}

function isoDateTime(offsetDays: number, hour = 9): string {
  return new Date(BASE_DATE + offsetDays * DAY + hour * 3_600_000).toISOString();
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

interface Spec {
  index: number;
  aucType: AuctionType;
  status: AuctionStatus;
  tradingStatus: TradingStatus;
  hideBetsHistory: boolean;
  hideContacts: boolean;
  noViewCargoPrice: boolean;
  hasMyBet: boolean;
  canSetBet: boolean;
  betsCount: number;
  hasCanceledBet: boolean;
  startPrice: number;
  currentPrice: number;
  availablePrice: number;
  minPrice: number | null;
  maxPrice: number | null;
  bidStep: number | null;
  pricePerKm: number | null;
}

function buildSpec(i: number): Spec {
  const aucType = aucTypeCycle[i % aucTypeCycle.length]!;
  const status = statusCycle[i % statusCycle.length]!;
  const canSetBet = (status === 'Active' || status === 'Trading') && i % 4 !== 0;
  const startPrice = 50_000 + (i % 10) * 10_000;
  const minPrice = i % 11 === 0 ? null : startPrice - 20_000;
  const maxPrice = i % 11 === 0 ? null : startPrice + 40_000;
  const bidStep = i % 10 === 0 ? null : STEP;
  const delta = (i % 5) * STEP;
  const rawCurrent =
    aucType === 'Down' ? startPrice - delta : aucType === 'Up' ? startPrice + delta : startPrice;
  const currentPrice = clamp(rawCurrent, minPrice ?? 0, maxPrice ?? Number.MAX_SAFE_INTEGER);
  const availableRaw =
    aucType === 'Down'
      ? currentPrice - STEP
      : aucType === 'Up'
        ? currentPrice + STEP
        : currentPrice;

  return {
    index: i,
    aucType,
    status,
    tradingStatus: tradingStatusCycle[i % tradingStatusCycle.length]!,
    hideBetsHistory: i % 7 === 0,
    hideContacts: i % 5 === 0,
    noViewCargoPrice: i % 6 === 0,
    hasMyBet: i % 3 === 0,
    canSetBet,
    betsCount: i % 4 === 0 ? 0 : (i % 5) + 1,
    hasCanceledBet: i % 4 !== 0 && i % 6 === 1,
    startPrice,
    currentPrice,
    availablePrice: clamp(availableRaw, minPrice ?? 0, maxPrice ?? Number.MAX_SAFE_INTEGER),
    minPrice,
    maxPrice,
    bidStep,
    pricePerKm: i % 9 === 0 ? null : 40 + (i % 20),
  };
}

function withVat(net: number): { with_vat: number; without_vat: number } {
  return { without_vat: net, with_vat: Math.round(net * 1.2) };
}

function buildBets(spec: Spec): BetDto[] {
  const bets: BetDto[] = [];
  for (let j = 0; j < spec.betsCount; j += 1) {
    const net = spec.currentPrice + (spec.aucType === 'Up' ? -j * STEP : j * STEP);
    const prices = withVat(Math.max(net, STEP));
    const isCanceled = spec.hasCanceledBet && j === spec.betsCount - 1;
    bets.push({
      uuid: `bet-${pad(spec.index)}-${j + 1}`,
      carrier: carrierAt(spec.index + j),
      place: 0,
      price_with_vat: prices.with_vat,
      price_without_vat: prices.without_vat,
      vat: vatCycle[j % vatCycle.length]!,
      is_winner: false,
      is_canceled: isCanceled,
      cancel_reason: isCanceled ? 'Ставка отозвана перевозчиком' : null,
      created_at: isoDateTime(spec.index, 10 + j),
    });
  }

  if (spec.hasMyBet) {
    const prices = withVat(spec.currentPrice);
    bets.push({
      uuid: `bet-${pad(spec.index)}-me`,
      carrier: currentCarrier,
      place: 0,
      price_with_vat: prices.with_vat,
      price_without_vat: prices.without_vat,
      vat: 'With',
      is_winner: false,
      is_canceled: false,
      cancel_reason: null,
      created_at: isoDateTime(spec.index, 18),
    });
  }

  return assignPlaces(bets, spec.aucType, spec.status === 'Finished');
}

function buildRoute(spec: Spec): RoutePointDto[] {
  const load = cityAt(spec.index);
  const unload = cityAt(spec.index + 5);
  const address = (label: string) => (spec.hideContacts ? null : label);
  const points: RoutePointDto[] = [
    {
      order: 1,
      kind: 'Load',
      city: load,
      address: address('ул. Промышленная, 1'),
      lat: spec.hideContacts ? null : 55.75,
      lng: spec.hideContacts ? null : 37.61,
      date: isoDateTime(spec.index, 9),
    },
    {
      order: 2,
      kind: 'Unload',
      city: unload,
      address: address('ул. Складская, 12'),
      lat: spec.hideContacts ? null : 59.93,
      lng: spec.hideContacts ? null : 30.33,
      date: isoDateTime(spec.index + 2, 15),
    },
  ];
  return points;
}

function buildRecord(i: number): AuctionRecord {
  const spec = buildSpec(i);
  const load = cityAt(i);
  const unload = cityAt(i + 5);
  const loadDate = isoDate(i);
  const unloadDate = isoDate(i + 2);
  const createdAt = isoDateTime(-(SEED_COUNT - i), 8);
  const bets = buildBets(spec);
  const myBet = bets.find((bet) => bet.carrier.uuid === currentCarrier.uuid);

  const detail: AuctionDetailDto = {
    uuid: `auc-${pad(i)}`,
    cargo_num: `A-${1000 + i}`,
    organizer: {
      uuid: `org-${pad(i % organizerNames.length)}`,
      name: organizerNames[i % organizerNames.length]!,
      inn: `77${pad(i)}0012${i % 10}`,
      rating: i % 4 === 0 ? null : 4 + (i % 10) / 10,
    },
    contacts: spec.hideContacts
      ? null
      : {
          person: 'Иван Петров',
          phone: '+7 (900) 000-00-00',
          email: 'logist@example.com',
        },
    route: buildRoute(spec),
    cargo: {
      name: cargoNames[i % cargoNames.length]!,
      weight_kg: 1000 * (5 + (i % 18)),
      volume_m3: 20 + (i % 60),
      body_type: bodyTypeCycle[i % bodyTypeCycle.length]!,
    },
    vehicle_requirements: {
      body_types: [bodyTypeCycle[i % bodyTypeCycle.length]!],
      min_capacity_kg: i % 3 === 0 ? null : 1000 * (5 + (i % 18)),
      temperature_mode: spec.aucType === 'Down' && i % 2 === 0 ? 'от +2 до +6 °C' : null,
      loading_type: i % 2 === 0 ? 'Задняя' : null,
      adr: i % 5 === 0,
    },
    payment: {
      type: paymentTypeCycle[i % paymentTypeCycle.length]!,
      vat: vatCycle[i % vatCycle.length]!,
      deferral_days: paymentTypeCycle[i % paymentTypeCycle.length] === 'Deferred' ? 14 : null,
      prepay_percent: paymentTypeCycle[i % paymentTypeCycle.length] === 'Prepay' ? 30 : null,
    },
    trading: {
      auc_type: spec.aucType,
      status: spec.status,
      trading_status: spec.tradingStatus,
      currency: 'RUB',
      current_price: spec.currentPrice,
      available_price: spec.availablePrice,
      start_price: spec.startPrice,
      price_per_km: spec.pricePerKm,
      min_price: spec.minPrice,
      max_price: spec.maxPrice,
      bid_step: spec.bidStep,
      can_set_bet: spec.canSetBet,
      has_my_bet: spec.hasMyBet,
      my_bet: myBet
        ? {
            uuid: myBet.uuid,
            price: myBet.price_without_vat,
            place: myBet.place,
            trading_status: spec.tradingStatus,
            created_at: myBet.created_at,
          }
        : null,
    },
    restrictions: {
      can_set_bet: spec.canSetBet,
      hide_bets_history: spec.hideBetsHistory,
      hide_points_address_and_contacts: spec.hideContacts,
      no_view_cargo_price: spec.noViewCargoPrice,
    },
    created_at: createdAt,
  };

  return {
    detail,
    bets,
    isAvailable: spec.canSetBet,
    loadCityId: load.id,
    unloadCityId: unload.id,
    loadDate,
    unloadDate,
    createdAt,
  };
}

export function createSeed(): AuctionRecord[] {
  return Array.from({ length: SEED_COUNT }, (_, i) => buildRecord(i));
}
