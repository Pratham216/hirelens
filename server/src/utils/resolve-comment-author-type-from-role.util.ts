import type { CandidateCommentAuthorType } from "../types/candidate-comment-author-type.type";

export function resolveCommentAuthorTypeFromRole(
  role: string | null | undefined
): CandidateCommentAuthorType {
  return role === "client" ? "interviewer" : "recruiter";
}
