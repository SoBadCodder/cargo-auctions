import type { ChipColor } from './dictionaries';
import type { PrimaryAction } from './primary-action';

export interface RoutePointVm {
  order: number;
  kindLabel: string;
  cityName: string;
  address: string;
  date: string;
}

export interface OrganizerVm {
  name: string;
  inn: string;
  rating: string;
}

export interface ContactsVm {
  person: string;
  phone: string;
  email: string;
}

export interface CargoVm {
  name: string;
  weight: string;
  volume: string;
  bodyTypeLabel: string;
}

export interface VehicleRequirementsVm {
  bodyTypes: string;
  minCapacity: string;
  temperature: string;
  loadingType: string;
  adr: boolean;
}

export interface PaymentVm {
  typeLabel: string;
  vatLabel: string;
  deferralDays: string;
  prepayPercent: string;
}

export interface TradingParamsVm {
  currentPrice: string;
  availablePrice: string;
  startPrice: string;
  minPrice: string;
  maxPrice: string;
  bidStep: string;
  pricePerKm: string;
}

export interface MyBetVm {
  price: string;
  place: number;
  statusLabel: string;
}

export interface AuctionDetailVm {
  uuid: string;
  cargoNum: string;
  createdAt: string;
  aucTypeLabel: string;
  statusLabel: string;
  statusColor: ChipColor;
  tradingStatusLabel: string;
  tradingStatusColor: ChipColor;
  organizer: OrganizerVm;
  contacts: ContactsVm | null;
  contactsHidden: boolean;
  route: RoutePointVm[];
  addressesHidden: boolean;
  cargo: CargoVm;
  vehicle: VehicleRequirementsVm;
  payment: PaymentVm;
  trading: TradingParamsVm;
  priceHidden: boolean;
  myBet: MyBetVm | null;
  primaryAction: PrimaryAction;
  betsHidden: boolean;
}
