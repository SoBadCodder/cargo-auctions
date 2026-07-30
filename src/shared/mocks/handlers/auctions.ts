import { delay, http, HttpResponse } from 'msw';

import type { AuctionListRequestDto, CreateBetRequestDto } from '@/shared/api/contracts';

import {
  createAuctionBet,
  getAuctionBets,
  getAuctionDetail,
  listAuctions,
  listCities,
  MockHttpError,
} from '../db';

const BASE = '*/api';
const MOCK_DELAY_MS = import.meta.env.MODE === 'test' ? 0 : 400;

function errorResponse(error: unknown): Response {
  if (error instanceof MockHttpError) {
    return HttpResponse.json(error.body, { status: error.status });
  }
  throw error;
}

export const auctionHandlers = [
  http.post(`${BASE}/auctions/list`, async ({ request }) => {
    const body = (await request.json()) as AuctionListRequestDto;
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json(listAuctions(body));
  }),

  http.get(`${BASE}/auctions/:uuid/bets`, async ({ params }) => {
    await delay(MOCK_DELAY_MS);
    try {
      return HttpResponse.json(getAuctionBets(String(params.uuid)));
    } catch (error) {
      return errorResponse(error);
    }
  }),

  http.post(`${BASE}/auctions/:uuid/bets`, async ({ params, request }) => {
    const body = (await request.json()) as CreateBetRequestDto;
    await delay(MOCK_DELAY_MS);
    try {
      return HttpResponse.json(createAuctionBet(String(params.uuid), body), { status: 201 });
    } catch (error) {
      return errorResponse(error);
    }
  }),

  http.get(`${BASE}/auctions/:uuid`, async ({ params }) => {
    await delay(MOCK_DELAY_MS);
    try {
      return HttpResponse.json(getAuctionDetail(String(params.uuid)));
    } catch (error) {
      return errorResponse(error);
    }
  }),

  http.get(`${BASE}/dictionaries/cities`, async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json({ items: listCities() });
  }),
];
