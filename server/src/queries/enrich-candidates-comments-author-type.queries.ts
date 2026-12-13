import { findUserHrRolesByUserIds } from "@queries/user-hr.queries";
import { resolveCommentAuthorTypeFromRole } from "@utils/resolve-comment-author-type-from-role.util";
import type { CandidateCommentAuthorType } from "../types/candidate-comment-author-type.type";
import type { JobApplicationCommentForEnrichment } from "../types/job-application-comment-for-enrichment.type";

function getHrUserIdString(
  hrUserId: JobApplicationCommentForEnrichment["hrUserId"]
): string | null {
  if (!hrUserId) {
    return null;
  }
  return typeof hrUserId === "string" ? hrUserId : hrUserId.toString();
}

function collectUserIdsNeedingLookup(
  candidates: Array<{ comments?: JobApplicationCommentForEnrichment[] }>
): string[] {
  const ids = new Set<string>();
  for (const candidate of candidates) {
    for (const comment of candidate.comments ?? []) {
      if (
        comment.authorType === "recruiter" ||
        comment.authorType === "interviewer"
      ) {
        continue;
      }
      const id = getHrUserIdString(comment.hrUserId);
      if (id) {
        ids.add(id);
      }
    }
  }
  return [...ids];
}

async function buildUserIdToAuthorTypeMap(
  userIds: string[]
): Promise<Map<string, CandidateCommentAuthorType>> {
  const map = new Map<string, CandidateCommentAuthorType>();
  if (userIds.length === 0) {
    return map;
  }

  const userHrs = await findUserHrRolesByUserIds(userIds);

  for (const userHr of userHrs) {
    const userId =
      typeof userHr.userId === "string"
        ? userHr.userId
        : userHr.userId?.toString();
    if (!userId) {
      continue;
    }
    map.set(userId, resolveCommentAuthorTypeFromRole(userHr.role));
  }

  return map;
}

function resolveAuthorTypeForComment(
  comment: JobApplicationCommentForEnrichment,
  userIdToAuthorType: Map<string, CandidateCommentAuthorType>
): CandidateCommentAuthorType {
  if (
    comment.authorType === "recruiter" ||
    comment.authorType === "interviewer"
  ) {
    return comment.authorType;
  }
  const id = getHrUserIdString(comment.hrUserId);
  if (id && userIdToAuthorType.has(id)) {
    return userIdToAuthorType.get(id) ?? "recruiter";
  }
  return "recruiter";
}

export async function enrichCandidatesCommentsAuthorType(
  candidates: Array<{ comments?: JobApplicationCommentForEnrichment[] }>
): Promise<void> {
  const userIds = collectUserIdsNeedingLookup(candidates);
  const userIdToAuthorType = await buildUserIdToAuthorTypeMap(userIds);

  for (const candidate of candidates) {
    if (!candidate.comments?.length) {
      continue;
    }
    for (const comment of candidate.comments) {
      comment.authorType = resolveAuthorTypeForComment(
        comment,
        userIdToAuthorType
      );
    }
  }
}
