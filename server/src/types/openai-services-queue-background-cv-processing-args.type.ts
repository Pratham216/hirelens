export interface QueueBackgroundCVProcessingArgs {
  JDGrading: unknown;
  finalCVGrading: unknown;
  job_application_id: string;
  technical_skill: string[];
  _isBulkUpload: boolean;
  isCreateInterviewByJDandCV: boolean;
  _cvContent?: string;
  userId?: string;
  jdUrl?: string;
  cvUrl?: string;
}
