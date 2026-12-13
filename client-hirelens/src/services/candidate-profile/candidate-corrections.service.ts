import { isAxiosError } from "@hirelens/api-client/axios-helpers";
import type {
  OverrideCandidateRatingBody,
  UpdateCandidateDetailsBody,
} from "@hirelens/contracts/rest-onboarding";
import { apiClient } from "@/api/client/api-client";

export async function updateCandidateDetails(
  candidateId: string,
  body: UpdateCandidateDetailsBody
): Promise<void> {
  await apiClient.patch(
    `/onboarding/candidateprofile/${candidateId}/details`,
    body
  );
}

export async function overrideCandidateRating(
  candidateId: string,
  body: OverrideCandidateRatingBody
): Promise<{ screeningScore: number }> {
  const response = await apiClient.patch<{
    data: { screeningScore: number };
  }>(`/onboarding/candidateprofile/${candidateId}/rating`, body);
  return response.data.data;
}

/** The server's message when it sent one (e.g. duplicate email), else a fallback. */
export function correctionErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error)) {
    const message = (error.response?.data as { message?: unknown } | undefined)
      ?.message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }
  return fallback;
}
