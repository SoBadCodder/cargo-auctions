import { Box, Card, CardContent, Divider, Skeleton, Stack } from '@mui/material';

import { cardShadow } from '@/shared/config/theme';

const AuctionCardSkeleton = () => (
  <Card elevation={0} sx={{ boxShadow: cardShadow }}>
    <CardContent>
      <Stack spacing={1.25}>
        <Skeleton width="45%" height={26} />
        <Stack direction="row" spacing={0.5}>
          <Skeleton width={72} height={24} />
          <Skeleton width={72} height={24} />
          <Skeleton width={40} height={24} />
        </Stack>
        <Skeleton width="70%" height={22} />
        <Skeleton width="55%" height={16} />
        <Divider />
        <Skeleton width="40%" height={30} />
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.25 }}>
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} height={32} />
          ))}
        </Box>
      </Stack>
      <Skeleton height={36} sx={{ mt: 2, borderRadius: 1 }} />
    </CardContent>
  </Card>
);

export default AuctionCardSkeleton;
