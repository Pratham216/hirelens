import type React from "react";
import { useCallback } from "react";
import {
  normalizeFavoriteKey,
  useToggleFavoriteMutation,
} from "@/hooks/flow/favorites-helpers";
import { useFavoritesQuery } from "@/hooks/flow/use-favorites";
import type { TalentPoolCandidateItem } from "@/types/talent-pool/talent-pool-search.types";

function isFavoriteKey(
  favorites: string[],
  candidate: Pick<TalentPoolCandidateItem, "id" | "email">
): boolean {
  const email = candidate.email?.trim().toLowerCase();
  if (email) {
    return favorites.some((entry) => normalizeFavoriteKey(entry) === email);
  }
  return favorites.includes(candidate.id);
}

export function useTalentPoolFavorites() {
  const favoritesQuery = useFavoritesQuery();
  const toggleFavorite = useToggleFavoriteMutation();
  const favoriteKeys = favoritesQuery.data ?? [];

  const withFavoriteFlags = useCallback(
    (candidates: TalentPoolCandidateItem[]) =>
      candidates.map((candidate) => ({
        ...candidate,
        isFavorite: isFavoriteKey(favoriteKeys, candidate),
      })),
    [favoriteKeys]
  );

  const handleToggleFavorite = useCallback(
    (candidate: TalentPoolCandidateItem, event?: React.MouseEvent) => {
      event?.stopPropagation();
      const idOrEmail = candidate.email.trim() || candidate.id;
      if (!idOrEmail) {
        return;
      }
      toggleFavorite.mutate({
        idOrEmail,
        email: candidate.email,
        candidateId: candidate.id,
        desiredFavorite: !candidate.isFavorite,
      });
    },
    [toggleFavorite]
  );

  return {
    withFavoriteFlags,
    handleToggleFavorite,
    isFavoritesPending: favoritesQuery.isPending,
  };
}
