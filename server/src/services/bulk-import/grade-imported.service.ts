import {
  type BulkImportTargetJob,
  importedApplicationExists,
} from "@queries/job-application-import.queries";
import { queueBackgroundJobForApplication } from "@services/grading/cv-grading-enrichment-queue.util";
import { processApplicationInBatch } from "@services/grading/cv-grading-queue.util";
import { gradeOneCandidate } from "@services/grading/grade-one-candidate.util";
import type { JobAppDoc } from "../../types/controller-hirelens-onboarding-utils-cv-grading.types";
import type { RateCVForContentOptions } from "../../types/controller-hirelens-onboarding-utils-cv-grading-helpers-rate-cv-for-content-options.type";

export interface GradeImportedResult {
  cancelled: boolean;
  screeningScore: number;
}

const CANCELLED_CRITERIA_MARKS = 0;

export async function gradeImportedApplication(params: {
  req: RateCVForContentOptions["req"];
  application: JobAppDoc;
  applicationId: string;
  cvContent: Record<string, unknown>;
  targetJob: BulkImportTargetJob;
}): Promise<GradeImportedResult> {
  const { req, application, applicationId, cvContent, targetJob } = params;
  const jdGrading = targetJob.jdGrading;
  const { technicalSkill, response } = await gradeOneCandidate({
    content: cvContent,
    index: 0,
    jdGrading,
    jobApplications: [application],
    req,
    isBulkUpload: true,
  });
  const technicalSkillArray: string[][] = [[...technicalSkill]];

  const stillExists = await importedApplicationExists(applicationId);
  if (stillExists === false) {
    return { cancelled: true, screeningScore: CANCELLED_CRITERIA_MARKS };
  }

  const screeningScoreArray: number[] = [];

  await processApplicationInBatch({
    application,
    index: 0,
    typedResponses: [response],
    technicalSkillArray,
    contentArray: [cvContent],
    fileUrl: [application.resume || null],
    jobData: { total_marks: targetJob.total_marks || 0 },
    jdGrading,
    isBulkUpload: true,
    req: { user: { _id: req.user?._id } },
    screeningScoreArray,
  });

  await queueBackgroundJobForApplication({
    application,
    index: 0,
    response,
    technicalSkillArray,
    contentArray: [cvContent],
    fileUrl: [application.resume || null],
    jdGrading,
    isBulkUpload: true,
    req,
  });

  const screeningScore = screeningScoreArray[0] ?? 0;

  return { cancelled: false, screeningScore };
}
