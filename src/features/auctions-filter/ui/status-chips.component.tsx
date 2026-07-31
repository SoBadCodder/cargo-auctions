import { Box, Chip } from '@mui/material';

import type { AuctionStatus } from '@/shared/api/contracts';
import { auctionStatusLabels } from '@/entities/auction';

interface StatusChipsProps {
  statuses: AuctionStatus[];
}

const StatusChips = ({ statuses }: StatusChipsProps) => (
  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
    {statuses.map((status) => (
      <Chip key={status} size="small" label={auctionStatusLabels[status]} />
    ))}
  </Box>
);

export default StatusChips;
