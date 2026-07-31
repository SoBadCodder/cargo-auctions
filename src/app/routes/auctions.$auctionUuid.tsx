import { createFileRoute } from '@tanstack/react-router';

import { auctionDetailOptions } from '@/entities/auction';
import { AuctionDetailPage } from '@/pages/auction-detail';
import { detailSearchSchema } from '@/pages/auction-detail/model/detail-search';

export const Route = createFileRoute('/auctions/$auctionUuid')({
  validateSearch: detailSearchSchema,
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(auctionDetailOptions(params.auctionUuid)),
  component: AuctionDetailPage,
});
