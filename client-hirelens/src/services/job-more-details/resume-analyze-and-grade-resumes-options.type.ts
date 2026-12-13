import type React from "react";
import type {
  GradingProgressMap,
  UploadCvResponses,
  UploadProgress,
} from "@/types/job";

export interface AnalyzeAndGradeResumesOptions {
  uploadedResumes: File[];
  uploadCvResponses: UploadCvResponses;
  setIsUploadingCv: (value: boolean) => void;
  setUploadProgress: React.Dispatch<React.SetStateAction<UploadProgress>>;
  setUploadCvResponses: React.Dispatch<React.SetStateAction<UploadCvResponses>>;
  stageOfBulkUpload: string;
  sourcedFrom?: string;
  selectedReasons: string[];
  setGradingProgressMap: React.Dispatch<
    React.SetStateAction<GradingProgressMap>
  >;
  setIsBulkUploadTriggered: (value: boolean) => void;
  setIsGrading: (value: boolean) => void;
  setIsSuccess: (value: boolean) => void;
  fetchJobDetails: () => Promise<void>;
  handleCloseUploadPopup: () => void;
  parserFlow?: "whitetable" | "pratham";
  gradingEngine?: "gpt" | "claude";
  onClose?: (event: React.SyntheticEvent, reason?: string) => void;
  setPipelineProgress?: React.Dispatch<
    React.SetStateAction<Record<string, string>>
  >;
  jobTitle?: string;
  onProgress?: (data: {
    phase: "analyzing" | "grading";
    graded?: number;
    total?: number;
  }) => void;
  onSaveFailed?: (failedFiles: File[]) => void | Promise<void>;
  onFileOutcome?: (outcome: {
    fileName: string;
    success: boolean;
    message: string;
    dismissFirst: boolean;
    silent: boolean;
  }) => void;
  onLinksQueued?: (count: number) => void;
  onGradingTaskStarted?: (processId: string) => void;
  onComplete?: (data: {
    jobId: string;
    jobTitle: string;
    resumeCount: number;
    gradingTimeMs?: number;
    failedCount: number;
    duplicateCount: number;
  }) => void;
}
