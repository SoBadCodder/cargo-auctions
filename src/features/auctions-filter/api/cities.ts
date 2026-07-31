import { queryOptions } from '@tanstack/react-query';

import type { CityDto } from '@/shared/api/contracts';
import { httpClient } from '@/shared/api/http-client';

export const cityKeys = {
  all: ['cities'] as const,
};

export function fetchCities(): Promise<CityDto[]> {
  return httpClient.get<{ items: CityDto[] }>('/dictionaries/cities').then((data) => data.items);
}

export function citiesOptions() {
  return queryOptions({
    queryKey: cityKeys.all,
    queryFn: fetchCities,
    staleTime: Infinity,
  });
}
