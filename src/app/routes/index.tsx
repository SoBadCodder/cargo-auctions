import { createFileRoute } from '@tanstack/react-router';

import { AuctionsListPage } from '@/pages/auctions-list';
import { auctionsSearchSchema } from '@/features/auctions-filter';

export const Route = createFileRoute('/')({
  validateSearch: auctionsSearchSchema,
  component: AuctionsListPage,
});
