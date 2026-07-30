import type { MyBetDto, TradingDto } from './auctions';
import type { VatType } from './common';

export interface CarrierRefDto {
  uuid: string;
  name: string;
  rating: number | null;
}

export interface BetDto {
  uuid: string;
  carrier: CarrierRefDto;
  place: number;
  price_with_vat: number;
  price_without_vat: number;
  vat: VatType;
  is_winner: boolean;
  is_canceled: boolean;
  cancel_reason: string | null;
  created_at: string;
}

export interface BetsResponseDto {
  items: BetDto[];
  participants_count: number;
  is_hidden: boolean;
}

export interface CreateBetRequestDto {
  price: number;
  vat?: VatType;
}

export interface CreateBetResponseDto {
  bet: MyBetDto;
  trading: TradingDto;
}
