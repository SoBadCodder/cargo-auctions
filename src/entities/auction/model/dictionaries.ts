import type {
  AuctionStatus,
  AuctionType,
  BodyType,
  PaymentType,
  TradingStatus,
  VatType,
} from '@/shared/api/contracts';

export type ChipColor =
  'default' | 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning';

export const auctionTypeLabels: Record<AuctionType, string> = {
  Request: 'Запрос цены',
  Up: 'На повышение',
  Down: 'На понижение',
  FixPrice: 'Фиксированная цена',
};

export const auctionStatusLabels: Record<AuctionStatus, string> = {
  Draft: 'Черновик',
  Active: 'Активен',
  Trading: 'Идут торги',
  Finished: 'Завершён',
  Canceled: 'Отменён',
};

export const auctionStatusColors: Record<AuctionStatus, ChipColor> = {
  Draft: 'default',
  Active: 'info',
  Trading: 'success',
  Finished: 'default',
  Canceled: 'error',
};

export const tradingStatusLabels: Record<TradingStatus, string> = {
  NoBid: 'Нет ставки',
  Leading: 'Лидируете',
  Losing: 'Проигрываете',
  Winner: 'Победитель',
  Lost: 'Проиграно',
};

export const tradingStatusColors: Record<TradingStatus, ChipColor> = {
  NoBid: 'default',
  Leading: 'success',
  Losing: 'warning',
  Winner: 'success',
  Lost: 'error',
};

export const bodyTypeLabels: Record<BodyType, string> = {
  Tent: 'Тент',
  Refrigerator: 'Рефрижератор',
  Isotherm: 'Изотерм',
  Container: 'Контейнер',
  Flatbed: 'Бортовой',
  Tanker: 'Цистерна',
};

export const paymentTypeLabels: Record<PaymentType, string> = {
  Prepay: 'Предоплата',
  Deferred: 'Отсрочка',
  OnUnload: 'По выгрузке',
};

export const vatLabels: Record<VatType, string> = {
  With: 'с НДС',
  Without: 'без НДС',
};
