import { ArrowBack } from '@mui/icons-material';
import { Alert, Box, Button, Skeleton, Stack, Typography, Tab, Tabs } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { getRouteApi } from '@tanstack/react-router';

import { auctionDetailOptions, mapAuctionDetail } from '@/entities/auction';
import { PlaceBetDialog } from '@/features/place-bet';
import ButtonLink from '@/shared/ui/button-link.component';
import ChipOverflowGroup, { type ChipDescriptor } from '@/shared/ui/chip-overflow-group.component';

import BetsTab from './bets-tab.component';
import InfoTab from './info-tab.component';

const route = getRouteApi('/auctions/$auctionUuid');

const AuctionDetailPage = () => {
  const { auctionUuid } = route.useParams();
  const search = route.useSearch();
  const tab = search.tab ?? 'info';
  const navigate = route.useNavigate();
  const { data, isPending, isError, refetch } = useQuery(auctionDetailOptions(auctionUuid));

  if (isPending) {
    return (
      <Stack spacing={2}>
        <Skeleton width="40%" height={44} />
        <Skeleton width="60%" height={28} />
        <Skeleton height={240} />
      </Stack>
    );
  }

  if (isError) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={() => void refetch()}>
            Повторить
          </Button>
        }
      >
        Не удалось загрузить аукцион
      </Alert>
    );
  }

  const vm = mapAuctionDetail(data);
  const isBetOpen = search.bet === true && data.trading.can_set_bet;

  const headerChips: ChipDescriptor[] = [
    { key: 'status', label: vm.statusLabel, color: vm.statusColor },
    {
      key: 'trading',
      label: vm.tradingStatusLabel,
      color: vm.tradingStatusColor,
      variant: 'outlined',
    },
    { key: 'type', label: vm.aucTypeLabel, variant: 'outlined' },
  ];

  const handlePrimary = () => {
    if (vm.primaryAction.kind === 'make' || vm.primaryAction.kind === 'edit') {
      void navigate({ search: (prev) => ({ ...prev, bet: true }) });
    } else if (vm.primaryAction.kind === 'view') {
      void navigate({ search: (prev) => ({ ...prev, tab: 'bets' }) });
    }
  };

  const closeBet = () => void navigate({ search: (prev) => ({ ...prev, bet: undefined }) });

  return (
    <Stack spacing={2}>
      <ButtonLink
        to="/"
        search={{ page: 1 }}
        color="inherit"
        size="small"
        startIcon={<ArrowBack />}
        sx={{ alignSelf: 'flex-start' }}
      >
        К списку аукционов
      </ButtonLink>

      <Stack
        direction="row"
        spacing={1}
        sx={{ justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1 }}
      >
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
            Заявка № {vm.cargoNum}
          </Typography>
          <Box sx={{ mt: 1, maxWidth: 560 }}>
            <ChipOverflowGroup chips={headerChips} />
          </Box>
        </Box>
        <Button
          variant="contained"
          disableElevation
          disabled={vm.primaryAction.disabled}
          onClick={handlePrimary}
          sx={{
            transition: 'transform 120ms ease-out',
            '&:active': { transform: 'scale(0.96)' },
          }}
        >
          {vm.primaryAction.label}
        </Button>
      </Stack>

      <Tabs
        value={tab}
        onChange={(_, value: 'info' | 'bets') =>
          void navigate({ search: (prev) => ({ ...prev, tab: value }) })
        }
      >
        <Tab value="info" label="Информация" />
        <Tab value="bets" label="Ставки" />
      </Tabs>

      {tab === 'info' ? <InfoTab vm={vm} /> : <BetsTab auctionUuid={auctionUuid} />}

      <PlaceBetDialog
        auctionUuid={auctionUuid}
        trading={data.trading}
        open={isBetOpen}
        onClose={closeBet}
      />
    </Stack>
  );
};

export default AuctionDetailPage;
