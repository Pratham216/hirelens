import type { ResumeShareLinkResponse } from "@hirelens/contracts/rest-resume-share";
import { apiClient } from "@/api/client/api-client";

export async function createResumeShareLink(
  applicationId: string
): Promise<string> {
  const response = await apiClient.post<ResumeShareLinkResponse>(
    "/resume-share-links",
    { applicationId }
  );
  return response.data.data.url;
}
