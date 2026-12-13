import { useAppMutation } from "@hirelens/api-client/app-mutations";
import { apiClient } from "@/api/client/api-client";
import { queryKeys } from "@/api/query-keys";
import { notify } from "@/services/notify";
import { extractApiErrorMessage } from "@/utils/error/extract";

export interface ToggleFavoriteVars {
  idOrEmail: string;
  email?: string;
  candidateId?: string;
  desiredFavorite: boolean;
}

export function normalizeFavoriteKey(key: string): string {
  return key.trim().toLowerCase();
}

function toFavoriteKeys(
  idOrEmail: string,
  email?: string,
  candidateId?: string
): string[] {
  const keys = [idOrEmail, email, candidateId]
    .filter(
      (entry): entry is string =>
        typeof entry === "string" && entry.trim() !== ""
    )
    .map(normalizeFavoriteKey);
  return Array.from(new Set(keys));
}

export function useToggleFavoriteMutation() {
  const listKey = queryKeys.favorites.list();

  return useAppMutation({
    mutationFn: async ({ idOrEmail, desiredFavorite }: ToggleFavoriteVars) => {
      await apiClient.post("/dashboard/favorites/toggle", {
        idOrEmail,
        favorite: desiredFavorite,
      });
    },
    onMutate: async (
      { idOrEmail, email, candidateId, desiredFavorite }: ToggleFavoriteVars,
      queryClient
    ) => {
      await queryClient.cancelQueries({ queryKey: listKey });
      const previous = queryClient.getQueryData<string[]>(listKey);
      const keys = toFavoriteKeys(idOrEmail, email, candidateId);
      queryClient.setQueryData<string[]>(listKey, (old) => {
        const current = old ?? [];
        if (desiredFavorite) {
          const missing = keys.filter(
            (key) =>
              !current.some((entry) => normalizeFavoriteKey(entry) === key)
          );
          return missing.length === 0 ? current : [...current, ...missing];
        }
        const targets = new Set(keys);
        return current.filter(
          (entry) => !targets.has(normalizeFavoriteKey(entry))
        );
      });
      return { previous };
    },
    onError: (
      error: unknown,
      _vars: ToggleFavoriteVars,
      context: { previous?: string[] } | undefined,
      queryClient
    ) => {
      if (context?.previous) {
        queryClient.setQueryData<string[]>(listKey, context.previous);
      }
      notify.error(
        extractApiErrorMessage(
          error,
          "Failed to update favourite status on server."
        )
      );
    },
    onSuccess: (_data, vars) => {
      notify.success(
        vars.desiredFavorite
          ? "Candidate added to favourites!"
          : "Candidate removed from favourites!"
      );
    },
    onSettled: async (_data, _error, _variables, _context, queryClient) => {
      await queryClient.invalidateQueries({
        queryKey: listKey,
      });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.job.all,
      });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.talentPool.all,
      });
    },
  });
}
