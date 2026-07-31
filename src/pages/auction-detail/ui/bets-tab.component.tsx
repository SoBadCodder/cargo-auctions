import { Alert, Button, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';

import { auctionBetsOptions, BetRow, mapBetsResponse } from '@/entities/bet';

interface BetsTabProps {
  auctionUuid: string;
}

const BetsTab = ({ auctionUuid }: BetsTabProps) => {
  const { data, isPending, isError, refetch } = useQuery(auctionBetsOptions(auctionUuid));

  if (isPending) {
    return (
      <Stack spacing={1}>
        <Skeleton height={80} />
        <Skeleton height={80} />
        <Skeleton height={80} />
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
        Не удалось загрузить ставки
      </Alert>
    );
  }

  const vm = mapBetsResponse(data);

  if (vm.isHidden) {
    return (
      <Alert severity="info">
        История ставок скрыта организатором. Участников: {vm.participantsCount}
      </Alert>
    );
  }

  if (vm.isEmpty) {
    return (
      <Stack spacing={1} sx={{ py: 6, alignItems: 'center', textAlign: 'center' }}>
        <Typography variant="h6">Ставок пока нет</Typography>
        <Typography color="text.secondary">Станьте первым, кто сделает ставку.</Typography>
      </Stack>
    );
  }

  return (
    <Stack spacing={1}>
      <Typography variant="body2" color="text.secondary">
        Участников: {vm.participantsCount}
      </Typography>
      {vm.items.map((bet) => (
        <BetRow key={bet.uuid} bet={bet} />
      ))}
    </Stack>
  );
};

export default BetsTab;
