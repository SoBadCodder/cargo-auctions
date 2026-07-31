import type { AuctionDetailDto, RoutePointDto } from '@/shared/api/contracts';
import {
  EMPTY_VALUE,
  formatDateTime,
  formatMoney,
  formatText,
  formatVolume,
  formatWeight,
} from '@/shared/lib/format';

import {
  auctionStatusColors,
  auctionStatusLabels,
  auctionTypeLabels,
  bodyTypeLabels,
  paymentTypeLabels,
  tradingStatusColors,
  tradingStatusLabels,
  vatLabels,
} from './dictionaries';
import type { AuctionDetailVm, RoutePointVm } from './detail-view-model';
import { resolvePrimaryAction } from './primary-action';

const ADDRESS_HIDDEN = 'Адрес скрыт';
const PRICE_HIDDEN = 'Цена скрыта';

function formatRating(rating: number | null): string {
  return rating === null ? EMPTY_VALUE : rating.toFixed(1);
}

function mapRoutePoint(point: RoutePointDto, addressesHidden: boolean): RoutePointVm {
  return {
    order: point.order,
    kindLabel: point.kind === 'Load' ? 'Погрузка' : 'Выгрузка',
    cityName: point.city.name,
    address: addressesHidden ? ADDRESS_HIDDEN : formatText(point.address),
    date: formatDateTime(point.date),
  };
}

export function mapAuctionDetail(dto: AuctionDetailDto): AuctionDetailVm {
  const { trading, restrictions, payment, organizer, contacts } = dto;
  const addressesHidden = restrictions.hide_points_address_and_contacts;
  const priceHidden = restrictions.no_view_cargo_price;
  const price = (value: number | null): string =>
    priceHidden ? PRICE_HIDDEN : formatMoney(value, trading.currency);

  return {
    uuid: dto.uuid,
    cargoNum: dto.cargo_num,
    createdAt: formatDateTime(dto.created_at),
    aucTypeLabel: auctionTypeLabels[trading.auc_type],
    statusLabel: auctionStatusLabels[trading.status],
    statusColor: auctionStatusColors[trading.status],
    tradingStatusLabel: tradingStatusLabels[trading.trading_status],
    tradingStatusColor: tradingStatusColors[trading.trading_status],
    organizer: {
      name: organizer.name,
      inn: formatText(organizer.inn),
      rating: formatRating(organizer.rating),
    },
    contactsHidden: addressesHidden,
    contacts:
      addressesHidden || contacts === null
        ? null
        : {
            person: formatText(contacts.person),
            phone: formatText(contacts.phone),
            email: formatText(contacts.email),
          },
    route: [...dto.route]
      .sort((a, b) => a.order - b.order)
      .map((point) => mapRoutePoint(point, addressesHidden)),
    addressesHidden,
    cargo: {
      name: dto.cargo.name,
      weight: formatWeight(dto.cargo.weight_kg),
      volume: formatVolume(dto.cargo.volume_m3),
      bodyTypeLabel: bodyTypeLabels[dto.cargo.body_type],
    },
    vehicle: {
      bodyTypes: dto.vehicle_requirements.body_types.map((type) => bodyTypeLabels[type]).join(', '),
      minCapacity: formatWeight(dto.vehicle_requirements.min_capacity_kg),
      temperature: formatText(dto.vehicle_requirements.temperature_mode),
      loadingType: formatText(dto.vehicle_requirements.loading_type),
      adr: dto.vehicle_requirements.adr,
    },
    payment: {
      typeLabel: paymentTypeLabels[payment.type],
      vatLabel: vatLabels[payment.vat],
      deferralDays: payment.deferral_days === null ? EMPTY_VALUE : `${payment.deferral_days} дн.`,
      prepayPercent: payment.prepay_percent === null ? EMPTY_VALUE : `${payment.prepay_percent}%`,
    },
    trading: {
      currentPrice: price(trading.current_price),
      availablePrice: price(trading.available_price),
      startPrice: price(trading.start_price),
      minPrice: price(trading.min_price),
      maxPrice: price(trading.max_price),
      bidStep: priceHidden ? PRICE_HIDDEN : formatMoney(trading.bid_step, trading.currency),
      pricePerKm: priceHidden ? PRICE_HIDDEN : formatMoney(trading.price_per_km, trading.currency),
    },
    priceHidden,
    myBet: trading.my_bet
      ? {
          price: formatMoney(trading.my_bet.price, trading.currency),
          place: trading.my_bet.place,
          statusLabel: tradingStatusLabels[trading.my_bet.trading_status],
        }
      : null,
    primaryAction: resolvePrimaryAction({
      canSetBet: restrictions.can_set_bet,
      hasMyBet: trading.has_my_bet,
      canViewBets: !restrictions.hide_bets_history,
    }),
    betsHidden: restrictions.hide_bets_history,
  };
}
