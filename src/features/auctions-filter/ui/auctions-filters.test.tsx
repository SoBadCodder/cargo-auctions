import { ThemeProvider } from '@mui/material';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { createQueryClient } from '@/shared/config/query-client';
import { theme } from '@/shared/config/theme';

import { AuctionsFilters } from './auctions-filters.component';

function renderWithProviders(ui: ReactElement) {
  const queryClient = createQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>{ui}</ThemeProvider>
    </QueryClientProvider>,
  );
}

describe('AuctionsFilters', () => {
  it('applies typed cargo number', async () => {
    const onApply = vi.fn();
    renderWithProviders(<AuctionsFilters value={{}} onApply={onApply} onReset={vi.fn()} />);

    await userEvent.type(screen.getByLabelText('Номер заявки'), 'A-100');
    await userEvent.click(screen.getByRole('button', { name: 'Применить' }));

    expect(onApply).toHaveBeenCalledWith({ cargo_num: 'A-100' });
  });

  it('calls onReset when reset clicked', async () => {
    const onReset = vi.fn();
    renderWithProviders(
      <AuctionsFilters value={{ cargo_num: 'A-1' }} onApply={vi.fn()} onReset={onReset} />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Сбросить' }));
    expect(onReset).toHaveBeenCalledOnce();
  });
});
