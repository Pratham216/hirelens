import type React from "react";
import type { UploadCvResponses } from "@/types/job";
import type { ClientParserFlow } from "@/utils/validate/guards";

export interface PipelineCompleteData {
  jobId: string;
  jobTitle: string;
  resumeCount: number;
  gradingTimeMs?: number;
  failedCount: number;
  duplicateCount: number;
}

interface PipelineJob {
  jobId: string;
  jobTitle: string;
}

interface PipelineUpload {
  uploadedResumes: File[];
  uploadCvResponses: UploadCvResponses;
  duplicateCount: number;
}

interface PipelineFlow {
  showParsingEngine: boolean;
  parserFlow: ClientParserFlow;
  stageOfBulkUpload: string;
  sourcedFrom: string;
  selectedReasons: string[];
  isGrading: boolean;
}

interface PipelineLiveState {
  isClosing: boolean;
  activeBatches: number;
}

interface PipelineSetters {
  setIsUploadingCv: (value: boolean) => void;
  setIsBulkUploadTriggered: (value: boolean) => void;
  setIsGrading: (value: boolean) => void;
  setIsSuccess: (value: boolean | ((prev: boolean) => boolean)) => void;
  setUploadCvResponses: React.Dispatch<React.SetStateAction<UploadCvResponses>>;
  setGradingProgressMap: React.Dispatch<
    React.SetStateAction<Record<string, { progress?: number; done?: boolean }>>
  >;
  setPipelineProgress: React.Dispatch<
    React.SetStateAction<Record<string, string>>
  >;
  safeSetIsGrading: (value: boolean) => void;
  safeSetIsBulkUploadTriggered: (value: boolean) => void;
  safeSetUploadProgress: (
    action: React.SetStateAction<Record<string, number>>
  ) => void;
}

interface PipelineCallbacks {
  fetchJobDetails: () => Promise<void>;
  handleCloseUploadPopup: () => void;
  handleClose: () => Promise<void>;
  onClose: (event: React.SyntheticEvent, reason: string) => void;
  clearBackgroundTasks: (jobId?: string) => void;
  ensureSourcedFromSelected: () => boolean;
  handleSaveFailedResumes: (files?: File[]) => Promise<void>;
}

export interface UploadPipelineHandlersParams {
  job: PipelineJob;
  upload: PipelineUpload;
  flow: PipelineFlow;
  live: PipelineLiveState;
  actionButtonsRef: React.RefObject<HTMLDivElement | null>;
  setShouldMaintainScrollPosition: (value: boolean) => void;
  requestAutoClose: () => void;
  setters: PipelineSetters;
  callbacks: PipelineCallbacks;
}
