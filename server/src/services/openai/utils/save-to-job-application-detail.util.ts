import { saveDocument } from "@queries/cross-model/transactions.queries";
import { findJobApplicationDocById } from "@queries/job-application.queries";
import type { Document } from "mongoose";

type JobAppDetailDoc = Document & {
  cvGrading?: {
    profile_details?: {
      summary?: string | string[];
      technical_skill?: string[];
    } | null;
  } | null;
  technicalSkill?: string[];
};

function applyGradingResults(
  jobAppDetail: JobAppDetailDoc,
  technicalSkillResult: { technical_skill?: string[] },
  summaryResult: { summary?: string | string[] } | null
): void {
  const technicalSkills = technicalSkillResult?.technical_skill || [];
  const details = jobAppDetail?.cvGrading?.profile_details;
  if (details) {
    details.technical_skill = technicalSkills;
    if (summaryResult) {
      details.summary = Array.isArray(summaryResult?.summary)
        ? summaryResult.summary.filter(Boolean)
        : [summaryResult?.summary || "Job Application Summary not available."];
    }
  }
  jobAppDetail.technicalSkill = technicalSkills.slice(0, 3);
}

async function markJobApplicationAsProcessed(
  jobApplicationId: string
): Promise<void> {
  const processedJobApplication =
    await findJobApplicationDocById(jobApplicationId).exec();
  if (processedJobApplication) {
    processedJobApplication.set("backgroundProcessingCompleted", true);
    processedJobApplication.set("backgroundProcessingCompletedAt", new Date());
    await saveDocument(processedJobApplication);
  }
}

export async function saveToJobApplicationDetail(
  jobApplicationId: string,
  technicalSkillResult: { technical_skill?: string[] },
  summaryResult: { summary?: string | string[] } | null
): Promise<void> {
  const jobAppDetail = await findJobApplicationDocById(jobApplicationId)
    .orFail()
    .exec();

  applyGradingResults(jobAppDetail, technicalSkillResult, summaryResult);

  await saveDocument(jobAppDetail);

  await markJobApplicationAsProcessed(jobApplicationId);
}
