import { ArrowRightAlt } from '@mui/icons-material';
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Divider,
  Stack,
  Typography,
} from '@mui/material';

import ButtonLink from '@/shared/ui/button-link.component';
import ChipOverflowGroup, { type ChipDescriptor } from '@/shared/ui/chip-overflow-group.component';
import Field from '@/shared/ui/field.component';
import TextLink from '@/shared/ui/text-link.component';
import { cardShadow, cardShadowHover } from '@/shared/config/theme';

import type { AuctionCardVm } from '../model/view-model';

interface AuctionCardProps {
  auction: AuctionCardVm;
}

const tabularSx = { fontVariantNumeric: 'tabular-nums' } as const;

const AuctionCard = ({ auction }: AuctionCardProps) => {
  const detailParams = { auctionUuid: auction.uuid };
  const actionSearch =
    auction.primaryAction.kind === 'view' ? { tab: 'bets' as const } : { bet: true };

  const chips: ChipDescriptor[] = [
    { key: 'status', label: auction.statusLabel, color: auction.statusColor },
    {
      key: 'trading',
      label: auction.tradingStatusLabel,
      color: auction.tradingStatusColor,
      variant: 'outlined',
    },
    { key: 'type', label: auction.aucTypeLabel, variant: 'outlined' },
    ...(auction.hasMyBet
      ? [{ key: 'mybet', label: 'Моя ставка', color: 'primary' } satisfies ChipDescriptor]
      : []),
  ];

  return (
    <Card
      elevation={0}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        boxShadow: cardShadow,
        transition: 'box-shadow 150ms ease-out',
        '&:hover': { boxShadow: cardShadowHover },
      }}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        <Stack spacing={1.25}>
          <Box>
            <TextLink
              to="/auctions/$auctionUuid"
              params={detailParams}
              sx={{
                display: 'inline-block',
                color: 'text.primary',
                textDecoration: 'none',
                fontWeight: 700,
                fontSize: '1.0625rem',
                lineHeight: 1.3,
                ...tabularSx,
                '&:hover': { color: 'primary.main' },
              }}
            >
              № {auction.cargoNum}
            </TextLink>
          </Box>

          <ChipOverflowGroup chips={chips} />

          <Box>
            <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
              <Typography variant="body2" sx={{ fontWeight: 600, textWrap: 'pretty' }}>
                {auction.routeFrom}
              </Typography>
              <ArrowRightAlt fontSize="small" color="action" />
              <Typography variant="body2" sx={{ fontWeight: 600, textWrap: 'pretty' }}>
                {auction.routeTo}
              </Typography>
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={tabularSx}>
              Погрузка {auction.loadDate} · Выгрузка {auction.unloadDate}
            </Typography>
          </Box>

          <Divider />

          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, ...tabularSx }}>
              {auction.currentPrice}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={tabularSx}>
              {auction.pricePerKm}
            </Typography>
          </Box>

          <Box
            sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.25, ...tabularSx }}
          >
            <Field label="Груз" value={auction.cargoName} />
            <Field label="Кузов" value={auction.bodyTypeLabel} />
            <Field label="Вес" value={auction.cargoWeight} />
            <Field label="Объём" value={auction.cargoVolume} />
            <Field label="Шаг ставки" value={auction.bidStep} />
          </Box>
        </Stack>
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
            search={actionSearch}
            fullWidth
            variant="contained"
            disableElevation
            sx={{
              transition: 'transform 120ms ease-out, background-color 150ms ease-out',
              '&:active': { transform: 'scale(0.96)' },
            }}
          >
            {auction.primaryAction.label}
          </ButtonLink>
        )}
      </CardActions>
    </Card>
  );
};

export default AuctionCard;
