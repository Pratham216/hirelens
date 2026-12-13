import { randomUUID } from "node:crypto";
import { tryClaimBackgroundCvProcessing } from "@queries/job-application.queries";

export function mintClaimToken(): string {
  return randomUUID();
}

export function acquireClaimOnce(
  jobApplicationId: unknown,
  ownerToken: string
): Promise<{ won: boolean; claim: unknown }> {
  return tryClaimBackgroundCvProcessing(jobApplicationId, ownerToken);
}
