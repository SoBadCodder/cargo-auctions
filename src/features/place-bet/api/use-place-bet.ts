import { useMutation, useQueryClient } from '@tanstack/react-query';

import { auctionKeys } from '@/entities/auction';
import { betKeys, createAuctionBet } from '@/entities/bet';
import type { CreateBetRequestDto, CreateBetResponseDto } from '@/shared/api/contracts';

export const usePlaceBet = (auctionUuid: string) => {
  const queryClient = useQueryClient();

  return useMutation<CreateBetResponseDto, Error, CreateBetRequestDto>({
    mutationFn: (body) => createAuctionBet(auctionUuid, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: auctionKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: auctionKeys.detail(auctionUuid) });
      void queryClient.invalidateQueries({ queryKey: betKeys.list(auctionUuid) });
    },
  });
};
