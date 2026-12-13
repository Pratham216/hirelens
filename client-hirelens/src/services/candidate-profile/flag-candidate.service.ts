import { apiClient } from "@/api/client/api-client";

export interface FlagCandidateParams {
  candidateId: string;
  reason: string;
}

export async function flagCandidate(
  params: FlagCandidateParams
): Promise<void> {
  await apiClient.post("/dashboard/candidate/flag", {
    candidateId: params.candidateId,
    reason: params.reason,
  });
}
