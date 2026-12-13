import {
  findFlaggedCandidateLogJsonPayload,
  flagCandidateForReview,
} from "@queries/engagement-flags.queries";

export function flagCandidateForReviewFlow(input: {
  candidateId: string;
  reason: string;
  userEmail: string | undefined;
}): Promise<Awaited<ReturnType<typeof flagCandidateForReview>>> {
  return flagCandidateForReview({
    candidateId: input.candidateId,
    reason: input.reason,
    userEmail: input.userEmail,
  });
}

export function getFlaggedCandidateLogJson(input: {
  id: string | undefined;
  type: unknown;
  requesterEmail: string;
}): Promise<Awaited<ReturnType<typeof findFlaggedCandidateLogJsonPayload>>> {
  return findFlaggedCandidateLogJsonPayload({
    id: input.id,
    type: input.type,
    requesterEmail: input.requesterEmail,
  });
}
