import { ArrowRightAlt } from '@mui/icons-material';
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Divider,
  Stack,
  Typography,
} from '@mui/material';

import ButtonLink from '@/shared/ui/button-link.component';
import Field from '@/shared/ui/field.component';
import TextLink from '@/shared/ui/text-link.component';

import type { AuctionCardVm } from '../model/view-model';

interface AuctionCardProps {
  auction: AuctionCardVm;
}

const AuctionCard = ({ auction }: AuctionCardProps) => {
  const detailParams = { auctionUuid: auction.uuid };

  return (
    <Card variant="outlined" sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Stack
          direction="row"
          spacing={1}
          sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
        >
          <TextLink
            to="/auctions/$auctionUuid"
            params={detailParams}
            sx={{ fontWeight: 700, textDecoration: 'none' }}
          >
            № {auction.cargoNum}
          </TextLink>
          <Chip size="small" label={auction.aucTypeLabel} variant="outlined" />
        </Stack>

        <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap', gap: 0.5 }}>
          <Chip size="small" color={auction.statusColor} label={auction.statusLabel} />
          <Chip
            size="small"
            variant="outlined"
            color={auction.tradingStatusColor}
            label={auction.tradingStatusLabel}
          />
          {auction.hasMyBet ? <Chip size="small" color="primary" label="Моя ставка" /> : null}
        </Stack>

        <Stack direction="row" spacing={0.5} sx={{ mt: 1.5, alignItems: 'center' }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {auction.routeFrom}
          </Typography>
          <ArrowRightAlt fontSize="small" color="action" />
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {auction.routeTo}
          </Typography>
        </Stack>
        <Typography variant="caption" color="text.secondary">
          Погрузка {auction.loadDate} · Выгрузка {auction.unloadDate}
        </Typography>

        <Divider sx={{ my: 1.5 }} />

        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.5 }}>
          <Field label="Груз" value={auction.cargoName} />
          <Field label="Кузов" value={auction.bodyTypeLabel} />
          <Field label="Вес" value={auction.cargoWeight} />
          <Field label="Объём" value={auction.cargoVolume} />
          <Field label="Текущая цена" value={auction.currentPrice} />
          <Field label="Цена за км" value={auction.pricePerKm} />
          <Field label="Шаг ставки" value={auction.bidStep} />
        </Box>
      </CardContent>

      <CardActions sx={{ px: 2, pb: 2 }}>
        {auction.primaryAction.disabled ? (
          <Button fullWidth variant="outlined" disabled>
            {auction.primaryAction.label}
          </Button>
        ) : (
          <ButtonLink
            to="/auctions/$auctionUuid"
            params={detailParams}
            fullWidth
            variant="contained"
          >
            {auction.primaryAction.label}
          </ButtonLink>
        )}
      </CardActions>
    </Card>
  );
};

export default AuctionCard;
