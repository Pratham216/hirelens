import type { CandidateCommentAuthorType } from "./candidate-comment-author-type.type";

export interface JobApplicationCommentForEnrichment {
  text?: string;
  timestamp?: string;
  hrUserId?: { toString(): string } | string | null;
  hrUserName?: string;
  authorType?: CandidateCommentAuthorType;
  [key: string]: unknown;
}
