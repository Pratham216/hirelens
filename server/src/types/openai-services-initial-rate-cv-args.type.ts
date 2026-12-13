export interface InitialRateCvArgs {
  jdGrading: unknown;
  cvContent: string;
  technicalSkill: string[];
  nowEpoch: number;
  gradingEngine?: "gpt";
  signal?: AbortSignal;
  meta?: {
    jobApplicationId?: string;
    isBulkUpload?: boolean;
    isCreateInterviewByJdAndCv?: boolean;
    userId?: string;
    jdUrl?: string;
    cvUrl?: string;
  };
}
