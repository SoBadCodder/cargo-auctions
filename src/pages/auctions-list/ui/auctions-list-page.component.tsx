import { Stack, Typography } from '@mui/material';

export function AuctionsListPage() {
  return (
    <Stack spacing={1}>
      <Typography variant="h4" sx={{ fontWeight: 700 }}>
        Аукционы
      </Typography>
      <Typography color="text.secondary">
        Каркас проекта готов. Список аукционов появится здесь.
      </Typography>
    </Stack>
  );
}
