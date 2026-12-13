import {
  handleExperienceFallback,
  processCvGrading,
} from "@utils/profile-grading.util";
import {
  attachScreeningQuestions,
  populateShortFormSkills,
} from "@utils/screening-questions.util";
import mongoose from "mongoose";
import { Candidate } from "../model/candidate.model";
import { JobApplication } from "../model/job-application.model";
import { UserHr } from "../model/user-hr.model";
import type { JobApplicationCommentForEnrichment } from "../types/job-application-comment-for-enrichment.type";
import { extractS3ObjectKey } from "../utils/s3-url.util";
import { shapeCandidateProfileResponse } from "../utils/shape-candidate-profile-response.util";
import { assertCandidateProfileJobOwner } from "./assert-candidate-profile-job-owner.queries";
import { deleteDerivedFileBySourceKey } from "./derived-file.queries";
import { enrichCandidatesCommentsAuthorType } from "./enrich-candidates-comments-author-type.queries";
import { fetchAppliedJobs } from "./fetch-applied-jobs.queries";
import { findApplicationNumberByJobId, findJobApplicationDocById, updateOneJobApplication } from "./job-application.queries";
import { findJobProfileContextById } from "./job-description.queries";
import { findUserHrWithOrgByUserId } from "./user-hr.queries";

const markCandidateOpened = async (
  candidateId: string,
  candidateProfile: Record<string, unknown>
): Promise<void> => {
  if (candidateProfile.isOpened) {
    return;
  }
  await updateOneJobApplication(
    { _id: candidateId },
    { $set: { isOpened: true } }
  );
  candidateProfile.isOpened = true;
};

const attachApplicationNumber = async (
  candidateId: string,
  candidateProfile: Record<string, unknown>
): Promise<void> => {
  candidateProfile.applicationNumber = await findApplicationNumberByJobId(
    candidateProfile.jobId,
    candidateId
  );
};

const attachCompanyName = async (
  candidateProfile: Record<string, unknown>,
  addedBy: unknown
): Promise<void> => {
  if (!addedBy) {
    candidateProfile.company = "";
    return;
  }
  const userHr = await findUserHrWithOrgByUserId(addedBy).lean<{
    organisationId?: { organization_name?: string } | null;
  }>();

  const organisation = userHr?.organisationId;
  candidateProfile.company = organisation?.organization_name || "";
};

export interface CandidateProfileReadInput {
  candidateId: string;
  currentUserId: string;
  currentUserEmail: string | undefined;
}

export async function findCandidateProfile(
  input: CandidateProfileReadInput
): Promise<Record<string, unknown>> {
  const { candidateId, currentUserId, currentUserEmail } = input;
  const candidateProfile = await findJobApplicationDocById(candidateId)
    .lean<Record<string, unknown>>()
    .orFail();

  const profile = candidateProfile;
  const jobDescription = await findJobProfileContextById(profile.jobId).orFail();

  profile.salaryParam = jobDescription?.salary_param;
  attachScreeningQuestions(profile, jobDescription);

  processCvGrading(profile);
  profile.userRecordingUrl = null;
  profile.aiInterviewPending = false;
  profile.aiInterviewLink = null;

  populateShortFormSkills(
    profile.cvGrading as Record<string, unknown> | null,
    jobDescription.jdGrading as Record<string, unknown> | null
  );

  const aiInterviewEnabled = false;
  profile.aiInterviewEnabled = aiInterviewEnabled;

  handleExperienceFallback(profile);

  profile.jobTitle = jobDescription?.job_title;

  markCandidateOpened(candidateId, profile).catch(() => undefined);

  const [, , appliedJobs] = await Promise.all([
    assertCandidateProfileJobOwner({
      jobId: profile.jobId,
      currentUserId,
      jobRef: jobDescription,
    }),
    attachApplicationNumber(candidateId, profile),
    attachCompanyName(profile, jobDescription?.added_by),
    currentUserId
      ? fetchAppliedJobs({
          candidateEmail:
            typeof profile.email === "string" ? profile.email : undefined,
          excludeApplicationId: profile._id,
          currentUserId,
          currentUserEmail,
        })
      : Promise.resolve([]),
  ]);
  profile.appliedJobs = appliedJobs;

  const responseData = shapeCandidateProfileResponse(profile);

  if (Array.isArray(responseData.comments)) {
    await enrichCandidatesCommentsAuthorType([
      {
        comments: responseData.comments as JobApplicationCommentForEnrichment[],
      },
    ]);
  }

  return responseData;
}

export interface CandidateUploadedFileEntry {
  _id?: { toString(): string };
  uploadedBy?: { toString(): string } | string | null;
  name?: string;
  url?: string;
  contentType?: string;
  uploadedAt?: Date | string;
  uploadedByName?: string | null;
}

export interface CandidateFileDoc {
  uploadedFiles?: CandidateUploadedFileEntry[];
  jobId?: unknown;
  save: () => Promise<unknown>;
}

export interface DeletableFileRecord {
  doc: CandidateFileDoc;
  isJobApplication: boolean;
  files: CandidateUploadedFileEntry[];
  fileIndex: number;
}

export async function findCandidateFileDoc(
  candidateId: string
): Promise<CandidateFileDoc> {
  if (mongoose.isValidObjectId(candidateId)) {
    const jobApp = await findJobApplicationDocById(candidateId);
    if (jobApp) {
      return jobApp;
    }
    const candidate = await Candidate.findById(candidateId);
    if (candidate) {
      return candidate;
    }
  }
  return Candidate.findOne({ docid: candidateId }).orFail();
}

export async function loadDeletableFileRecord(
  candidateId: string,
  fileId: string
): Promise<DeletableFileRecord> {
  let doc: CandidateFileDoc | null = null;
  let isJobApplication = false;
  if (mongoose.isValidObjectId(candidateId)) {
    doc = await findJobApplicationDocById(candidateId);
    if (doc) {
      isJobApplication = true;
    } else {
      doc = await Candidate.findById(candidateId);
    }
  }
  if (!doc) {
    doc = await Candidate.findOne({ docid: candidateId }).orFail();
  }
  const files = doc.uploadedFiles || [];
  const fileIndex = files.findIndex((file) => file._id?.toString() === fileId);
  if (fileIndex < 0) {
    if (isJobApplication) {
      await JobApplication.findOne({
        _id: candidateId,
        "uploadedFiles._id": fileId,
      }).orFail();
    } else {
      await Candidate.findOne({
        $or: [{ _id: candidateId }, { docid: candidateId }],
        "uploadedFiles._id": fileId,
      }).orFail();
    }
  }
  return { doc, isJobApplication, files, fileIndex };
}

export async function assertCanUploadFile(
  candidateDoc: CandidateFileDoc,
  callerId: string
): Promise<void> {
  if (candidateDoc.jobId) {
    await assertCandidateProfileJobOwner({
      jobId: candidateDoc.jobId,
      currentUserId: callerId,
    });
    return;
  }
  await UserHr.findOne({ userId: callerId, role: { $ne: "client" } }).orFail();
}

export async function assertCanDeleteFile(params: {
  files: CandidateUploadedFileEntry[];
  fileIndex: number;
  isJobApplication: boolean;
  candidateDoc: CandidateFileDoc;
  callerId: string;
}): Promise<void> {
  const { files, fileIndex, isJobApplication, candidateDoc, callerId } = params;
  if (isJobApplication) {
    await assertCandidateProfileJobOwner({
      jobId: candidateDoc.jobId,
      currentUserId: callerId,
    });
    return;
  }
  const uploadedBy = files[fileIndex]?.uploadedBy?.toString();
  const fileId = files[fileIndex]?._id?.toString();
  if (uploadedBy === callerId) {
    return;
  }
  await Candidate.findOne({
    "uploadedFiles._id": fileId,
    "uploadedFiles.uploadedBy": callerId,
  }).orFail();
}

export async function persistUploadedFile(
  candidateDoc: CandidateFileDoc,
  file: { name: string; url: string; contentType: string },
  uploadedBy: unknown,
  uploadedByName: string
): Promise<Record<string, unknown>> {
  if (!candidateDoc.uploadedFiles) {
    candidateDoc.uploadedFiles = [];
  }

  candidateDoc.uploadedFiles.push({
    ...file,
    uploadedAt: new Date(),
    uploadedBy: uploadedBy || undefined,
    uploadedByName,
  });

  await candidateDoc.save();

  const savedFile = candidateDoc.uploadedFiles.at(
    -1
  ) as (typeof candidateDoc.uploadedFiles)[number];
  return {
    _id: savedFile._id?.toString(),
    name: savedFile.name,
    url: savedFile.url,
    contentType: savedFile.contentType,
    uploadedAt: savedFile.uploadedAt,
    uploadedByName: savedFile.uploadedByName,
  };
}

export async function removeUploadedFile(
  candidateDoc: CandidateFileDoc,
  files: CandidateUploadedFileEntry[],
  fileIndex: number
): Promise<void> {
  const [removed] = files.splice(fileIndex, 1);
  candidateDoc.uploadedFiles = files;
  await candidateDoc.save();
  const removedUrl =
    removed && typeof removed === "object"
      ? (removed as { url?: unknown }).url
      : null;
  if (typeof removedUrl === "string" && removedUrl.length > 0) {
    const sourceKey = extractS3ObjectKey(removedUrl);
    if (sourceKey) {
      await deleteDerivedFileBySourceKey(sourceKey);
    }
  }
}
