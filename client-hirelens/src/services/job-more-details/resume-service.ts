import { analyzeAndGradeResumes } from "@/services/job-more-details/resume-analyze-and-grade-resumes.util";

import type { AnalyzeAndGradeResumesOptions } from "@/services/job-more-details/resume-analyze-and-grade-resumes-options.type";
import { areAllResumesAnalyzed } from "@/services/job-more-details/resume-are-all-resumes-analyzed.util";
import { cancelAllProcessing } from "@/services/job-more-details/resume-cancel-all-processing.util";
import {
  type CancelFileParseOptions,
  cancelFileParse,
} from "@/services/job-more-details/resume-cancel-file-parse.util";
import { getDuplicateResumesCount } from "@/services/job-more-details/resume-get-duplicate-resumes-count.util";
import { getFailedResumes } from "@/services/job-more-details/resume-get-failed-resumes.util";
import { getFailedResumesCount } from "@/services/job-more-details/resume-get-failed-resumes-count.util";
import type { ResumeServiceContext } from "@/services/job-more-details/resume-resume-service-context.type";
import type { UploadCvResponses } from "@/types/job";
export class ResumeService {
  private readonly ctx: ResumeServiceContext;

  constructor(jobId: string) {
    this.ctx = {
      jobId,
      silentMode: false,
      abortController: null,
      fileParseAbortControllers: new Map(),
      fileParseProcessIds: new Map(),
      fileParseCancelReasons: new Map(),
      activeProcessIds: new Set(),
    };
  }

  getActiveProcessIds(): string[] {
    return [...this.ctx.activeProcessIds];
  }

  getActiveGradingProcessIds(): string[] {
    const parseIds = new Set(this.ctx.fileParseProcessIds.values());
    return [...this.ctx.activeProcessIds].filter((id) => !parseIds.has(id));
  }

  setSilentMode(silent: boolean) {
    this.ctx.silentMode = silent;
  }

  cancel() {
    cancelAllProcessing(this.ctx);
  }

  cancelFileParse(fileName: string, options?: CancelFileParseOptions): void {
    cancelFileParse(this.ctx, fileName, options);
  }

  areAllResumesAnalyzed(
    uploadedResumes: File[],
    uploadCvResponses: UploadCvResponses
  ) {
    return areAllResumesAnalyzed(uploadedResumes, uploadCvResponses);
  }

  getFailedResumesCount(
    uploadedResumes: File[],
    uploadCvResponses: UploadCvResponses
  ): number {
    return getFailedResumesCount(uploadedResumes, uploadCvResponses);
  }

  getDuplicateResumesCount(
    uploadedResumes: File[],
    uploadCvResponses: UploadCvResponses
  ): number {
    return getDuplicateResumesCount(uploadedResumes, uploadCvResponses);
  }

  getFailedResumes(
    uploadedResumes: File[],
    uploadCvResponses: UploadCvResponses
  ): File[] {
    return getFailedResumes(uploadedResumes, uploadCvResponses);
  }

  analyzeAndGradeResumes(
    options: AnalyzeAndGradeResumesOptions
  ): Promise<void> {
    return analyzeAndGradeResumes(
      this.ctx,
      options
    );
  }
}
