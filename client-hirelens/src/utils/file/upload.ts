import type {
  PipelineCompleteData,
  UploadPipelineHandlersParams,
} from "@/components/overlays/upload-dialog-pipeline-types";
import { saveCandidateUploadedFile } from "@/services/candidate-profile/save-candidate-uploaded-file";
import type { ResumeService } from "@/services/job-more-details/resume-service";
import { uploadFileToS3 } from "@/services/s3-upload.service";
import type { UploadedFile } from "@/types/candidate-profile";
import type {
  GradingProgressMap,
  UploadCvResponses,
  UploadProgress,
} from "@/types/job";
import type { ClientParserFlow } from "@/utils/validate/guards";

const ALLOWED_EXTENSIONS = new Set([".pdf", ".docx"]);
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
export const MAX_FILE_SIZE = 200 * 1024 * 1024;

export const RESUME_ACCEPT =
  ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

function getFileExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf(".");
  if (lastDot < 0) {
    return "";
  }
  return fileName.slice(lastDot).toLowerCase();
}

export function isAllowedFile(file: File): boolean {
  const extension = getFileExtension(file.name);
  if (!ALLOWED_EXTENSIONS.has(extension)) {
    return false;
  }
  if (!file.type) {
    return true;
  }
  return ALLOWED_MIME_TYPES.has(file.type);
}

function getContentType(file: File): string {
  if (file.type && ALLOWED_MIME_TYPES.has(file.type)) {
    return file.type;
  }
  if (getFileExtension(file.name) === ".docx") {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  return "application/pdf";
}

export function getOversizedFilesError(files: File[]): string | null {
  const oversizedFiles = files.filter((file) => file.size > MAX_FILE_SIZE);
  if (oversizedFiles.length === 0) {
    return null;
  }
  const oversizedNames = oversizedFiles.map((file) => file.name).join(", ");
  return `${oversizedNames} — exceeds the 200MB file size limit. Please upload a smaller file.`;
}

export function filterValidSizedFiles(files: File[]): File[] {
  return files.filter((file) => file.size <= MAX_FILE_SIZE);
}

export const filterAllowedFiles = (selected: File[]): File[] => {
  const allowed = selected.filter((file) => {
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    return ext === ".pdf" || ext === ".docx";
  });

  return allowed;
};

const uploadSingleCandidateFile = async (
  candidateId: string,
  file: File
): Promise<UploadedFile | null> => {
  const contentType = getContentType(file);
  const fileUrl = await uploadFileToS3({
    file,
    maxFileSize: MAX_FILE_SIZE,
  });
  const res = await saveCandidateUploadedFile(candidateId, {
    fileName: file.name,
    fileUrl,
    contentType,
  });
  if (res.statusCode !== 200 || !res.data) {
    return null;
  }
  return {
    _id: res.data._id,
    name: res.data.name,
    url: res.data.url,
    contentType: res.data.contentType,
    uploadedAt: res.data.uploadedAt,
    uploadedByName: res.data.uploadedByName,
  };
};

export const uploadCandidateFiles = async (
  candidateId: string,
  validFiles: File[]
): Promise<{ uploadedList: UploadedFile[]; failedCount: number }> => {
  const uploadedList: UploadedFile[] = [];
  let failedCount = 0;
  for (const file of validFiles) {
    await uploadSingleCandidateFile(candidateId, file).then(
      (uploaded) => {
        if (uploaded) {
          uploadedList.push(uploaded);
        }
      },
      () => {
        failedCount++;
      }
    );
  }
  return { uploadedList, failedCount };
};

export const buildInitialProgress = (files: File[]): UploadProgress => {
  const initialProgress: UploadProgress = {};
  for (const file of files) {
    initialProgress[file.name] = 0;
  }
  return initialProgress;
};

export function getResumesToAnalyze(
  uploadedResumes: File[],
  uploadCvResponses: UploadCvResponses
): File[] {
  return uploadedResumes.filter((file) => {
    const response = uploadCvResponses[file.name];
    if (!response) {
      return true;
    }
    return response.success === false && !response.isDuplicate;
  });
}

export function getFailedResumesToRetry(
  uploadedResumes: File[],
  uploadCvResponses: UploadCvResponses
): File[] {
  return uploadedResumes.filter((file) => {
    const response = uploadCvResponses[file.name];
    return response?.success === false && !response.isDuplicate;
  });
}

type SetStateAction<S> = S | ((prev: S) => S);
type Dispatch<A> = (value: A) => void;

interface RunAnalyzePipelineParams {
  resumeService: ResumeService;
  resumesToProcess: File[];
  uploadCvResponses: UploadCvResponses;
  setIsUploadingCv: (value: boolean) => void;
  safeSetUploadProgress: (
    action: SetStateAction<Record<string, number>>
  ) => void;
  setUploadCvResponses: Dispatch<SetStateAction<UploadCvResponses>>;
  stageOfBulkUpload: string;
  sourcedFrom: string;
  selectedReasons: string[];
  setGradingProgressMap: Dispatch<
    SetStateAction<Record<string, { progress?: number; done?: boolean }>>
  >;
  showParsingEngine: boolean;
  parserFlow: ClientParserFlow;
  safeSetIsBulkUploadTriggered: (value: boolean) => void;
  safeSetIsGrading: (value: boolean) => void;
  isClosing: boolean;
  setIsSuccess: (value: boolean | ((prev: boolean) => boolean)) => void;
  fetchJobDetails: () => Promise<void>;
  handleCloseUploadPopup: () => void;
  jobTitle: string;
  setPipelineProgress: Dispatch<SetStateAction<Record<string, string>>>;
  onClose: UploadPipelineHandlersParams["callbacks"]["onClose"];
  handleSaveFailedResumes: (files?: File[]) => Promise<void>;
  onFileOutcome?: (outcome: {
    fileName: string;
    success: boolean;
    message: string;
    dismissFirst: boolean;
    silent: boolean;
  }) => void;
  onLinksQueued?: (count: number) => void;
  onGradingTaskStarted?: (processId: string) => void;
  onComplete: (data: PipelineCompleteData) => void;
}

export async function runUploadAnalyzePipeline(
  params: RunAnalyzePipelineParams
): Promise<void> {
  await params.resumeService.analyzeAndGradeResumes({
    uploadedResumes: params.resumesToProcess,
    uploadCvResponses: params.uploadCvResponses,
    setIsUploadingCv: params.setIsUploadingCv,
    setUploadProgress: params.safeSetUploadProgress,
    setUploadCvResponses: params.setUploadCvResponses,
    stageOfBulkUpload: params.stageOfBulkUpload,
    sourcedFrom: params.sourcedFrom,
    selectedReasons: params.selectedReasons,
    setGradingProgressMap: params.setGradingProgressMap,
    parserFlow: params.showParsingEngine ? params.parserFlow : "pratham",
    setIsBulkUploadTriggered: params.safeSetIsBulkUploadTriggered,
    setIsGrading: params.safeSetIsGrading,
    setIsSuccess: (val) => {
      if (!params.isClosing) {
        params.setIsSuccess(val);
      }
    },
    fetchJobDetails: params.fetchJobDetails,
    handleCloseUploadPopup: params.handleCloseUploadPopup,
    jobTitle: params.jobTitle,
    setPipelineProgress: params.setPipelineProgress,
    onClose: (event, reason?: string) => {
      params.onClose(event, reason || "close");
    },
    onSaveFailed: params.handleSaveFailedResumes,
    onFileOutcome: params.onFileOutcome,
    onLinksQueued: params.onLinksQueued,
    onGradingTaskStarted: params.onGradingTaskStarted,
    onComplete: params.onComplete,
  });
}

export function scrollUploadActionButtons(
  actionButtonsRef: { current: HTMLDivElement | null },
  onMaintainScrollPosition: () => void
): void {
  setTimeout(() => {
    if (!actionButtonsRef.current) {
      return;
    }

    const container = actionButtonsRef.current.closest(
      "[data-radix-dialog-content]"
    ) as HTMLElement | null;

    if (container) {
      const scrollToBottom = () => {
        container.scrollTop = container.scrollHeight;
      };

      actionButtonsRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });

      setTimeout(() => {
        scrollToBottom();
        onMaintainScrollPosition();
      }, 400);
    } else {
      actionButtonsRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
      onMaintainScrollPosition();
    }
  }, 100);
}

export function removeResume(options: {
  fileName: string;
  uploadedResumes: File[];
  setUploadedResumes: (files: File[]) => void;
  setUploadCvResponses: Dispatch<SetStateAction<UploadCvResponses>>;
  setUploadProgress: Dispatch<SetStateAction<UploadProgress>>;
  setGradingProgressMap: Dispatch<SetStateAction<GradingProgressMap>>;
  handleCloseUploadPopup: () => void;
}) {
  const {
    fileName,
    uploadedResumes,
    setUploadedResumes,
    setUploadCvResponses,
    setUploadProgress,
    setGradingProgressMap,
    handleCloseUploadPopup,
  } = options;
  const newResumes = uploadedResumes.filter((file) => file.name !== fileName);
  setUploadedResumes(newResumes);
  setUploadCvResponses((prev) => {
    const newResponses: UploadCvResponses = { ...prev };
    delete newResponses[fileName];
    return newResponses;
  });
  setUploadProgress((prev) => {
    const newProgress: UploadProgress = { ...prev };
    delete newProgress[fileName];
    return newProgress;
  });
  setGradingProgressMap((prev) => {
    const newProgressMap: GradingProgressMap = { ...prev };
    delete newProgressMap[fileName];
    return newProgressMap;
  });

  if (newResumes.length === 0) {
    handleCloseUploadPopup();
  }
}
