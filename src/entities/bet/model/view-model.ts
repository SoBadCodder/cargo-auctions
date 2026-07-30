export interface BetVm {
  uuid: string;
  place: number;
  carrierName: string;
  carrierRating: string;
  priceWithVat: string;
  priceWithoutVat: string;
  vatLabel: string;
  isWinner: boolean;
  isCanceled: boolean;
  cancelReason: string | null;
  createdAt: string;
}

export interface BetsListVm {
  items: BetVm[];
  participantsCount: number;
  isHidden: boolean;
  isEmpty: boolean;
}
