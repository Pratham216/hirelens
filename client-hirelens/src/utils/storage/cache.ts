import { apiClient } from "@/api/client/api-client";
import { queryKeys } from "@/api/query-keys";
import type { UserData } from "@/types/user";

export const candidateProfileQueryKey = (candidateId: string | null) =>
  queryKeys.candidate.profile(candidateId);

export async function fetchUserData(): Promise<UserData> {
  const res = await apiClient.get<{ data: UserData }>("/auth/userinformation");
  return res.data.data;
}
