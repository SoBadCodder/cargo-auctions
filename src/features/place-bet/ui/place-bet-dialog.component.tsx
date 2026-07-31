import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
} from '@mui/material';
import { useForm } from 'react-hook-form';

import type { TradingDto } from '@/shared/api/contracts';
import { ApiError } from '@/shared/api/http-client';
import { formatMoney } from '@/shared/lib/format';
import { toast } from '@/shared/lib/toast-store';

import { usePlaceBet } from '../api/use-place-bet';
import { createBetSchema, type BetFormValues } from '../model/bet-schema';
import { map422ToFieldErrors } from '../model/map-422';
import BetContext from './bet-context.component';

interface PlaceBetDialogProps {
  auctionUuid: string;
  trading: TradingDto;
  open: boolean;
  onClose: () => void;
}

const PlaceBetDialog = ({ auctionUuid, trading, open, onClose }: PlaceBetDialogProps) => {
  const placeBet = usePlaceBet(auctionUuid);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<{ price: unknown }, unknown, BetFormValues>({
    resolver: zodResolver(
      createBetSchema({
        minPrice: trading.min_price,
        maxPrice: trading.max_price,
        bidStep: trading.bid_step,
      }),
    ),
    defaultValues: { price: trading.available_price },
  });

  const onSubmit = handleSubmit((values) => {
    placeBet.mutate(
      { price: values.price },
      {
        onSuccess: () => {
          toast.success('Ставка принята');
          onClose();
        },
        onError: (error) => {
          if (error instanceof ApiError && error.status === 422) {
            for (const fieldError of map422ToFieldErrors(error.body)) {
              if (fieldError.field === 'price') {
                setError('price', { message: fieldError.message });
              }
            }
            return;
          }
          toast.error('Не удалось сделать ставку');
        },
      },
    );
  });

  const hint = [
    `Доступная цена: ${formatMoney(trading.available_price, trading.currency)}`,
    trading.bid_step !== null ? `шаг ${formatMoney(trading.bid_step, trading.currency)}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={(event) => void onSubmit(event)}>
        <DialogTitle>{trading.has_my_bet ? 'Изменить ставку' : 'Сделать ставку'}</DialogTitle>
        <DialogContent>
          <BetContext trading={trading} />
          <DialogContentText sx={{ mb: 2 }}>{hint}</DialogContentText>
          <TextField
            autoFocus
            fullWidth
            type="number"
            label="Цена ставки"
            error={Boolean(errors.price)}
            helperText={errors.price?.message}
            {...register('price')}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Отмена</Button>
          <Button type="submit" variant="contained" loading={placeBet.isPending}>
            Отправить
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default PlaceBetDialog;
