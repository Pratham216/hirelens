export interface SaveBackgroundProcessingResultsOptions {
  isCreateInterviewByJDandCV: boolean;
  jobApplicationId: string;
  userId: string | undefined;
  technicalSkillResult: { technical_skill?: string[] };
  summaryResult: { summary?: string | string[] | null } | null;
  finalCVGrading: unknown;
  jdGrading: unknown;
  jdUrl: string | undefined;
  cvUrl: string | undefined;
}
