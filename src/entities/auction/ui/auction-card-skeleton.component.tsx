import { Card, CardContent, Divider, Skeleton, Stack } from '@mui/material';

const AuctionCardSkeleton = () => (
  <Card variant="outlined">
    <CardContent>
      <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
        <Skeleton width="40%" height={28} />
        <Skeleton width="25%" height={28} />
      </Stack>
      <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
        <Skeleton width={80} height={24} />
        <Skeleton width={80} height={24} />
      </Stack>
      <Skeleton width="70%" height={24} sx={{ mt: 1.5 }} />
      <Skeleton width="50%" height={18} />
      <Divider sx={{ my: 1.5 }} />
      <Stack spacing={1}>
        <Skeleton height={18} />
        <Skeleton height={18} />
        <Skeleton height={18} />
      </Stack>
      <Skeleton height={36} sx={{ mt: 2 }} />
    </CardContent>
  </Card>
);

export default AuctionCardSkeleton;
