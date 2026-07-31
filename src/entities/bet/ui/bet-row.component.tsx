import { Cancel, EmojiEvents } from '@mui/icons-material';
import { Box, Chip, Stack, Typography } from '@mui/material';

import type { BetVm } from '../model/view-model';

interface BetRowProps {
  bet: BetVm;
}

const BetRow = ({ bet }: BetRowProps) => (
  <Box
    sx={{
      p: 1.5,
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: 1,
      opacity: bet.isCanceled ? 0.6 : 1,
    }}
  >
    <Stack
      direction="row"
      spacing={1}
      sx={{ justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1 }}
    >
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Chip size="small" label={`#${bet.place}`} />
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {bet.carrierName}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Рейтинг: {bet.carrierRating}
          </Typography>
        </Box>
        {bet.isWinner ? (
          <Chip size="small" color="success" icon={<EmojiEvents />} label="Победитель" />
        ) : null}
        {bet.isCanceled ? (
          <Chip size="small" color="error" icon={<Cancel />} label="Отменена" />
        ) : null}
      </Stack>

      <Box sx={{ textAlign: 'right' }}>
        <Typography variant="body2" sx={{ fontWeight: 700 }}>
          {bet.priceWithVat}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          с НДС · {bet.priceWithoutVat} без НДС
        </Typography>
      </Box>
    </Stack>

    {bet.cancelReason ? (
      <Typography variant="caption" color="error" sx={{ display: 'block', mt: 0.5 }}>
        Причина: {bet.cancelReason}
      </Typography>
    ) : null}
    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
      {bet.createdAt}
    </Typography>
  </Box>
);

export default BetRow;
