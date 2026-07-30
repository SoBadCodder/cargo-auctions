import type { CityDto } from '@/shared/api/contracts';

export const cities: CityDto[] = [
  { id: 'msk', name: 'Москва' },
  { id: 'spb', name: 'Санкт-Петербург' },
  { id: 'nsk', name: 'Новосибирск' },
  { id: 'ekb', name: 'Екатеринбург' },
  { id: 'kzn', name: 'Казань' },
  { id: 'nn', name: 'Нижний Новгород' },
  { id: 'chel', name: 'Челябинск' },
  { id: 'sam', name: 'Самара' },
  { id: 'omsk', name: 'Омск' },
  { id: 'rnd', name: 'Ростов-на-Дону' },
  { id: 'ufa', name: 'Уфа' },
  { id: 'krd', name: 'Краснодар' },
  { id: 'perm', name: 'Пермь' },
  { id: 'vrn', name: 'Воронеж' },
  { id: 'vlg', name: 'Волгоград' },
  { id: 'krsk', name: 'Красноярск' },
];

export function cityAt(index: number): CityDto {
  const city = cities[index % cities.length];
  if (!city) throw new Error('Cities dictionary is empty');
  return city;
}
