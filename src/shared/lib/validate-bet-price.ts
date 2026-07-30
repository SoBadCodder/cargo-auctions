export interface BetPriceConstraints {
  minPrice: number | null;
  maxPrice: number | null;
  bidStep: number | null;
}

export type BetPriceErrorCode = 'required' | 'positive' | 'min' | 'max' | 'step';

export interface BetPriceError {
  code: BetPriceErrorCode;
  message: string;
}

export function validateBetPrice(
  price: number,
  { minPrice, maxPrice, bidStep }: BetPriceConstraints,
): BetPriceError | null {
  if (!Number.isFinite(price)) {
    return { code: 'required', message: 'Укажите цену ставки' };
  }
  if (price <= 0) {
    return { code: 'positive', message: 'Цена должна быть больше 0' };
  }
  if (minPrice !== null && price < minPrice) {
    return { code: 'min', message: `Цена не может быть ниже ${minPrice}` };
  }
  if (maxPrice !== null && price > maxPrice) {
    return { code: 'max', message: `Цена не может быть выше ${maxPrice}` };
  }
  if (bidStep !== null && price % bidStep !== 0) {
    return { code: 'step', message: `Цена должна быть кратна шагу ${bidStep}` };
  }
  return null;
}
