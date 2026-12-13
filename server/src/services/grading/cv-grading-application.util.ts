import { saveDocument } from "@queries/cross-model/transactions.queries";
import { findApplicationForGrading } from "@queries/job-application.queries";
import type {
  CVGradingResponseData,
  JobAppDoc,
  ProcessSingleApplicationOptions,
} from "../../types/controller-hirelens-onboarding-utils-cv-grading.types";
import { parseJsonRecord } from "../../utils/cv-grading-parse-body.util";

import {
  updateApplicationCvGrading,
  updateApplicationProfile,
} from "./cv-grading-application-grading.util";
import { applyParsedResumeToApplication } from "./cv-grading-parsed-resume.util";

interface SingleApplicationLike {
  _id: { toString(): string };
  stage?: string | null;
  resume?: string | null;
  email?: string | null;
  emailLower?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  phoneNumber?: string | null;
  linkedin?: string | null;
  experienceMonths?: number | null;
  dateOfBirth?: string | null;
  currentDesignation?: string | null;
  currentEmployer?: string | null;
  technicalSkill?: string[];
  screeningScore?: number;
  save(): Promise<unknown>;
}

async function loadSingleApplication(
  jobId: string,
  userId: unknown
): Promise<SingleApplicationLike> {
  const singleApplication = await findApplicationForGrading(
    jobId,
    userId
  ).orFail();
  return singleApplication;
}

function parseGradedContentItem(
  contentItem: Record<string, unknown> | undefined
): Record<string, unknown> {
  return parseJsonRecord(contentItem);
}

async function persistSingleApplication(
  singleApplication: SingleApplicationLike
): Promise<void> {
  await saveDocument(singleApplication);
}

export const processSingleApplication = async (
  options: ProcessSingleApplicationOptions
): Promise<JobAppDoc[]> => {
  const { req, job_id, fileUrl, typedResponses, jobData, contentArray } =
    options;
  if (!req.user) {
    return [];
  }
  const user_id = req.user._id;

  const singleApplication = await loadSingleApplication(job_id, user_id);

  singleApplication.resume = fileUrl[0] as string | null;

  const firstResponseData = typedResponses[0] as CVGradingResponseData;
  const contentItem = contentArray[0] as Record<string, unknown> | undefined;
  updateApplicationProfile(singleApplication, firstResponseData, contentItem);

  const singleResponseData = typedResponses[0] as
    | CVGradingResponseData
    | undefined;
  if (!singleResponseData) {
    return [singleApplication];
  }

  updateApplicationCvGrading(
    singleApplication,
    singleResponseData,
    jobData.total_marks
  );

  if (contentItem) {
    applyParsedResumeToApplication(
      singleApplication,
      parseGradedContentItem(contentItem)
    );
  }

  await persistSingleApplication(singleApplication);

  return [singleApplication];
};
