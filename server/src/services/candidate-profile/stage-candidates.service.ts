import { findStageCandidates } from "@queries/job-application-stage-candidates-page.queries";
import { findTalentPoolCandidates } from "@queries/job-application-talent-pool-page.queries";

export async function getStageCandidatesFlow(
  input: Parameters<typeof findStageCandidates>[0]
): Promise<Awaited<ReturnType<typeof findStageCandidates>>> {
  return await findStageCandidates(input);
}

export async function getTalentPoolCandidatesFlow(
  input: Parameters<typeof findTalentPoolCandidates>[0]
): Promise<Awaited<ReturnType<typeof findTalentPoolCandidates>>> {
  return await findTalentPoolCandidates(input);
}

