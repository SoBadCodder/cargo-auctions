export type PrimaryActionKind = 'make' | 'edit' | 'view' | 'disabled';

export interface PrimaryAction {
  kind: PrimaryActionKind;
  label: string;
  disabled: boolean;
}

export interface PrimaryActionInput {
  canSetBet: boolean;
  hasMyBet: boolean;
  canViewBets: boolean;
}

export function resolvePrimaryAction({
  canSetBet,
  hasMyBet,
  canViewBets,
}: PrimaryActionInput): PrimaryAction {
  if (canSetBet && !hasMyBet) {
    return { kind: 'make', label: 'Сделать ставку', disabled: false };
  }
  if (canSetBet && hasMyBet) {
    return { kind: 'edit', label: 'Изменить ставку', disabled: false };
  }
  if (!canSetBet && canViewBets) {
    return { kind: 'view', label: 'Смотреть ставки', disabled: false };
  }
  return { kind: 'disabled', label: 'Недоступно', disabled: true };
}
