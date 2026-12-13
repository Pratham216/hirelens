import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { queryKeys } from "@/api/query-keys";
import { useAuth } from "@/hooks/session/use-auth-session";
import type { UserData } from "@/types/user";
import { fetchUserData } from "@/utils/storage/cache";

export function useUserData() {
  const { isAuthenticated } = useAuth();

  return useQuery<UserData, Error>({
    queryKey: queryKeys.user.data(),
    queryFn: () => fetchUserData(),
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export function useClearUser() {
  const queryClient = useQueryClient();

  return useCallback(() => {
    queryClient.removeQueries({ queryKey: queryKeys.user.all });
  }, [queryClient]);
}
