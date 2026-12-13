import { resolveCommentAuthorTypeFromRole } from "@utils/resolve-comment-author-type-from-role.util";
import { JobApplication } from "../model/job-application.model";
import type { CandidateCommentAuthorType } from "../types/candidate-comment-author-type.type";
import { assertCandidateProfileJobOwner } from "./assert-candidate-profile-job-owner.queries";
import { saveDocument } from "./cross-model/transactions.queries";
import { findJobApplicationDocById } from "./job-application.queries";
import { findUserHrRole } from "./user-hr.queries";

interface CommentRef {
  _id: { toString(): string };
  text?: string;
  timestamp?: string;
}

export interface SavedCommentResult {
  commentId: string;
  candidateId: string;
  comment: string;
  timestamp: unknown;
  authorType: CandidateCommentAuthorType;
  jobId: string | null;
  jobApplicationId: string;
}

export async function saveCandidateCommentForApplication(params: {
  candidateId: string;
  comment: string;
  timestamp: string | number;
  hrUserId: string;
  hrUserName: string;
}): Promise<SavedCommentResult> {
  const { candidateId, comment, timestamp, hrUserId, hrUserName } = params;

  const jobApplication = await findJobApplicationDocById(candidateId).orFail();

  await assertCandidateProfileJobOwner({
    jobId: jobApplication.jobId,
    currentUserId: String(hrUserId),
  });

  const callerRole = hrUserId ? await findUserHrRole(hrUserId) : null;
  const authorType = resolveCommentAuthorTypeFromRole(callerRole);

  const newComment = {
    text: comment,

    timestamp: timestamp as string,
    hrUserId: hrUserId || undefined,
    hrUserName,
    authorType,
  };

  if (!jobApplication.comments) {
    jobApplication.comments = [] as typeof jobApplication.comments;
  }
  jobApplication.comments.push(newComment);

  await saveDocument(jobApplication);

  const [savedComment] = jobApplication.comments.slice(-1);

  return {
    commentId: savedComment._id.toString(),
    candidateId,
    comment,
    timestamp,
    authorType,
    jobId: jobApplication.jobId ? jobApplication.jobId.toString() : null,
    jobApplicationId: jobApplication._id.toString(),
  };
}

export interface UpdatedCommentResult {
  commentId: string;
  candidateId: string;
  comment: string;
  timestamp?: string | number;
}

export async function updateCandidateCommentOnApplication(params: {
  candidateId: string;
  commentId: string;
  comment: string;
  timestamp?: string | number;
}): Promise<UpdatedCommentResult> {
  const { candidateId, commentId, comment, timestamp } = params;

  const jobApplication = await findJobApplicationDocById(candidateId).orFail();

  const commentIndex = jobApplication.comments.findIndex(
    (c: CommentRef) => c._id.toString() === commentId.toString()
  );

  if (commentIndex === -1) {
    await JobApplication.findOne({
      _id: candidateId,
      "comments._id": commentId,
    }).orFail();
  }

  jobApplication.comments[commentIndex].text = comment;
  if (timestamp !== undefined) {
    jobApplication.comments[commentIndex].timestamp = timestamp as string;
  }

  await saveDocument(jobApplication);

  return {
    commentId,
    candidateId,
    comment,
    timestamp,
  };
}

export interface DeletedCommentResult {
  commentId: string;
  candidateId: string;
  jobId: string | null;
  jobApplicationId: string;
  commentPreview: string | null;
}

export async function deleteCandidateCommentFromApplication(params: {
  candidateId: string;
  commentId: string;
  hrUserId: string;
}): Promise<DeletedCommentResult> {
  const { candidateId, commentId, hrUserId } = params;

  const jobApplication = await findJobApplicationDocById(candidateId).orFail();

  await assertCandidateProfileJobOwner({
    jobId: jobApplication.jobId,
    currentUserId: hrUserId,
  });

  const commentIndex = jobApplication.comments.findIndex(
    (c: CommentRef) => c._id.toString() === commentId.toString()
  );

  if (commentIndex === -1) {
    await JobApplication.findOne({
      _id: candidateId,
      "comments._id": commentId,
    }).orFail();
  }

  const removedComment = jobApplication.comments[commentIndex] as CommentRef;
  const commentPreview = removedComment?.text || null;
  jobApplication.comments.splice(commentIndex, 1);

  await saveDocument(jobApplication);

  return {
    commentId,
    candidateId,
    jobId: jobApplication.jobId ? jobApplication.jobId.toString() : null,
    jobApplicationId: jobApplication._id.toString(),
    commentPreview,
  };
}
