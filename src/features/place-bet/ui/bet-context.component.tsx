import { Box, Typography } from '@mui/material';

import type { AuctionType, TradingDto } from '@/shared/api/contracts';
import { formatMoney } from '@/shared/lib/format';
import InfoRow from '@/shared/ui/info-row.component';

interface BetContextProps {
  trading: TradingDto;
}

const directionHints: Record<AuctionType, string> = {
  Down: 'Торги на понижение — выигрывает наименьшая цена',
  Up: 'Торги на повышение — выигрывает наибольшая цена',
  Request: 'Запрос цены — организатор выбирает лучшее предложение',
  FixPrice: 'Фиксированная цена — торги без снижения ставок',
};

const BetContext = ({ trading }: BetContextProps) => {
  const money = (value: number | null) => formatMoney(value, trading.currency);
  const bounds = [
    trading.min_price !== null ? `от ${money(trading.min_price)}` : null,
    trading.max_price !== null ? `до ${money(trading.max_price)}` : null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Box sx={{ mb: 2 }}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1, textWrap: 'pretty' }}>
        {directionHints[trading.auc_type]}
      </Typography>
      <Box sx={{ fontVariantNumeric: 'tabular-nums' }}>
        <InfoRow label="Текущая цена" value={money(trading.current_price)} />
        {trading.my_bet ? (
          <InfoRow
            label="Моя ставка"
            value={`${money(trading.my_bet.price)} · место ${trading.my_bet.place}`}
          />
        ) : null}
        {bounds ? <InfoRow label="Допустимо" value={bounds} /> : null}
      </Box>
    </Box>
  );
};

export default BetContext;
