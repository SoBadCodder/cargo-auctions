import type { AuctionType, BetDto } from '@/shared/api/contracts';

export function assignPlaces(bets: BetDto[], aucType: AuctionType, isFinished: boolean): BetDto[] {
  const active = bets.filter((bet) => !bet.is_canceled);
  const canceled = bets.filter((bet) => bet.is_canceled);

  active.sort((a, b) =>
    aucType === 'Up'
      ? b.price_without_vat - a.price_without_vat
      : a.price_without_vat - b.price_without_vat,
  );

  active.forEach((bet, index) => {
    bet.place = index + 1;
    bet.is_winner = isFinished && index === 0;
  });
  canceled.forEach((bet, index) => {
    bet.place = active.length + index + 1;
  });

  return [...active, ...canceled];
}
