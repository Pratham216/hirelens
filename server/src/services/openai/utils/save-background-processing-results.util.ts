import type { SaveBackgroundProcessingResultsOptions } from "../../../types/openai-services-save-background-processing-results-options.type";
import { saveToJobApplicationDetail } from "./save-to-job-application-detail.util";

const toNormalizedSummary = (
  summaryResult: { summary?: string | string[] | null } | null
): { summary?: string | string[] } | null => {
  if (!summaryResult) {
    return null;
  }
  return {
    summary: summaryResult.summary === null ? undefined : summaryResult.summary,
  };
};

export async function saveBackgroundProcessingResults(
  options: SaveBackgroundProcessingResultsOptions
): Promise<void> {
  const {
    isCreateInterviewByJDandCV: isCreateInterviewByJDandCVOpt,
    jobApplicationId: jobApplicationIdOpt,
    technicalSkillResult: technicalSkillResultOpt,
    summaryResult: summaryResultOpt,
  } = options;
  if (!isCreateInterviewByJDandCVOpt && jobApplicationIdOpt !== "") {
    const normalizedSummary = toNormalizedSummary(summaryResultOpt);
    await saveToJobApplicationDetail(
      jobApplicationIdOpt,
      technicalSkillResultOpt,
      normalizedSummary
    );
  }
}
