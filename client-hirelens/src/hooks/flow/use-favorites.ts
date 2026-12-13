import { useQuery } from "@tanstack/react-query";
import { useCallback } from "react";
import { apiClient } from "@/api/client/api-client";
import { queryKeys } from "@/api/query-keys";
import { useAuth } from "@/hooks/session/use-auth-session";
import { normalizeFavoriteKey } from "./favorites-helpers";

function isCandidateFavorite(
  favorites: string[],
  candidate: { _id?: string; id?: string; email?: string } | null | undefined
): boolean {
  if (!candidate) {
    return false;
  }
  const email = candidate.email?.trim().toLowerCase();
  if (email) {
    return favorites.some((id) => normalizeFavoriteKey(id) === email);
  }
  const id = candidate._id || candidate.id;
  return !!(id && favorites.includes(id));
}

const fetchFavorites = async (): Promise<string[]> => {
  const response = await apiClient.get<{
    data: { favorites: string[] };
  }>("/dashboard/favorites");

  return response.data.data.favorites ?? [];
};

export function useFavoritesQuery() {
  const { isAuthenticated } = useAuth();

  return useQuery<string[], Error>({
    queryKey: queryKeys.favorites.list(),
    queryFn: () => fetchFavorites(),
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export function useIsCandidateFavorite() {
  const favoritesQuery = useFavoritesQuery();

  return useCallback(
    (candidate: { _id?: string; id?: string; email?: string }) =>
      isCandidateFavorite(favoritesQuery.data ?? [], candidate),
    [favoritesQuery.data]
  );
}
