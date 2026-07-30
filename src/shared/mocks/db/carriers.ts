import type { CarrierRefDto } from '@/shared/api/contracts';

export const carriers: CarrierRefDto[] = [
  { uuid: 'car-01', name: 'ООО «ТрансЛогистик»', rating: 4.8 },
  { uuid: 'car-02', name: 'ИП Ковалёв А.В.', rating: 4.5 },
  { uuid: 'car-03', name: 'ООО «АвтоКарго»', rating: 4.9 },
  { uuid: 'car-04', name: 'ООО «РейсГрупп»', rating: 4.2 },
  { uuid: 'car-05', name: 'ТК «Магистраль»', rating: 4.6 },
  { uuid: 'car-06', name: 'ИП Смирнов Д.Н.', rating: null },
  { uuid: 'car-07', name: 'ООО «ПутьВперёд»', rating: 4.1 },
  { uuid: 'car-08', name: 'ТК «ГрузСервис»', rating: 3.9 },
];

export const currentCarrier: CarrierRefDto = {
  uuid: 'me',
  name: 'Вы (текущий перевозчик)',
  rating: 4.7,
};

export function carrierAt(index: number): CarrierRefDto {
  const carrier = carriers[index % carriers.length];
  if (!carrier) throw new Error('Carriers dictionary is empty');
  return carrier;
}
