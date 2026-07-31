import { ArrowBack } from '@mui/icons-material';
import { Alert, Button, Chip, Skeleton, Stack, Typography, Tab, Tabs } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { getRouteApi } from '@tanstack/react-router';

import { auctionDetailOptions, mapAuctionDetail } from '@/entities/auction';
import { PlaceBetDialog } from '@/features/place-bet';
import ButtonLink from '@/shared/ui/button-link.component';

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
        sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
      >
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Заявка № {vm.cargoNum}
        </Typography>
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.5 }}
        >
          <Chip label={vm.aucTypeLabel} variant="outlined" />
          <Chip color={vm.statusColor} label={vm.statusLabel} />
          <Chip color={vm.tradingStatusColor} variant="outlined" label={vm.tradingStatusLabel} />
          <Button variant="contained" disabled={vm.primaryAction.disabled} onClick={handlePrimary}>
            {vm.primaryAction.label}
          </Button>
        </Stack>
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
