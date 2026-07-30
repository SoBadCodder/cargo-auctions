import type { RequestHandler } from 'msw';

import { auctionHandlers } from './auctions';

export const handlers: RequestHandler[] = [...auctionHandlers];
