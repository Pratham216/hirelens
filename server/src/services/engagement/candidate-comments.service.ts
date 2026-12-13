import {
  deleteCandidateCommentFromApplication,
  saveCandidateCommentForApplication,
  updateCandidateCommentOnApplication,
} from "@queries/engagement-comments.queries";

export async function saveCandidateCommentFlow(
  input: Parameters<typeof saveCandidateCommentForApplication>[0]
): Promise<Awaited<ReturnType<typeof saveCandidateCommentForApplication>>> {
  return await saveCandidateCommentForApplication(input);
}

export async function updateCandidateCommentFlow(
  input: Parameters<typeof updateCandidateCommentOnApplication>[0]
): Promise<Awaited<ReturnType<typeof updateCandidateCommentOnApplication>>> {
  return await updateCandidateCommentOnApplication(input);
}

export async function deleteCandidateCommentFlow(
  input: Parameters<typeof deleteCandidateCommentFromApplication>[0]
): Promise<Awaited<ReturnType<typeof deleteCandidateCommentFromApplication>>> {
  return await deleteCandidateCommentFromApplication(input);
}
