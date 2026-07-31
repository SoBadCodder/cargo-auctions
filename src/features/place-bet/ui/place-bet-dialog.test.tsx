import { ThemeProvider } from '@mui/material';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { TradingDto } from '@/shared/api/contracts';
import { createQueryClient } from '@/shared/config/query-client';
import { theme } from '@/shared/config/theme';
import { resetDb } from '@/shared/mocks/db';
import { createSeed } from '@/shared/mocks/db/seed';

import PlaceBetDialog from './place-bet-dialog.component';

function biddable(): { uuid: string; trading: TradingDto } {
  const record = createSeed().find((r) => r.detail.trading.can_set_bet)!;
  return { uuid: record.detail.uuid, trading: record.detail.trading };
}

function renderDialog(onClose: () => void) {
  const { uuid, trading } = biddable();
  const queryClient = createQueryClient();
  render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <PlaceBetDialog auctionUuid={uuid} trading={trading} open onClose={onClose} />
      </ThemeProvider>
    </QueryClientProvider>,
  );
  return trading;
}

beforeEach(() => {
  resetDb();
});

describe('PlaceBetDialog', () => {
  it('shows validation error for an invalid price and does not submit', async () => {
    const onClose = vi.fn();
    renderDialog(onClose);

    const input = screen.getByLabelText('Цена ставки');
    await userEvent.clear(input);
    await userEvent.type(input, '123');
    await userEvent.click(screen.getByRole('button', { name: 'Отправить' }));

    expect(await screen.findByText(/кратна|ниже|больше/)).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('submits a valid price and closes on success', async () => {
    const onClose = vi.fn();
    const trading = renderDialog(onClose);

    const input = screen.getByLabelText('Цена ставки');
    await userEvent.clear(input);
    await userEvent.type(input, String(trading.available_price));
    await userEvent.click(screen.getByRole('button', { name: 'Отправить' }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });
});
