import {
  claimGradingTaskFailure,
  markGradingTaskProcessing,
} from "@queries/cv-grading.queries";
import { cleanupUngradedBulkApplications } from "../../queues/cv-grading/cleanup-ungraded-bulk-applications.util";
import { completeGradingTask } from "../../queues/cv-grading/progress.util";
import { emitCvGradingStatus } from "../../utils/emit-cv-grading-status.util";
import {
  interviewStagePercent as interviewStagePercentImpl,
  reportInterviewStage as reportInterviewStageImpl,
} from "./interview-stage.service";
import {
  finishResumeAnalysis as finishResumeAnalysisImpl,
  reportResumeAnalysisStage as reportResumeAnalysisStageImpl,
  startResumeAnalysis as startResumeAnalysisImpl,
} from "./resume-analysis-stage.service";

export type InterviewStage = import("./interview-stage.service").InterviewStage;
export type ResumeAnalysisStage =
  import("./resume-analysis-stage.service").ResumeAnalysisStage;

export function interviewStagePercent(stage: InterviewStage): number {
  return interviewStagePercentImpl(stage);
}

export async function reportInterviewStage(
  requestId: string,
  userId: string,
  stage: InterviewStage
): Promise<void> {
  await reportInterviewStageImpl(requestId, userId, stage);
}

export function startResumeAnalysis(
  requestId: string | undefined,
  userId = ""
): Promise<{ cancelled: boolean }> {
  return startResumeAnalysisImpl(requestId, userId);
}

export function reportResumeAnalysisStage(
  requestId: string | undefined,
  userId: string,
  stage: ResumeAnalysisStage
): void {
  reportResumeAnalysisStageImpl(requestId, userId, stage);
}

export function finishResumeAnalysis(
  requestId: string | undefined,
  userId: string,
  outcome: { ok: true; result?: unknown } | { ok: false; error: string }
): void {
  finishResumeAnalysisImpl(requestId, userId, outcome);
}

export async function startGrading(
  userId: string,
  taskId: string,
  jobId: string
): Promise<void> {
  await markGradingTaskProcessing(taskId);
  emitCvGradingStatus({
    status: "progress",
    userId,
    taskId,
    jobId,
    percent: 0,
  });
}

export function reportGradingProgress(
  userId: string,
  taskId: string,
  jobId: string,
  result?: unknown
): void {
  emitCvGradingStatus({
    status: "progress",
    userId,
    taskId,
    jobId,
    result,
  });
}

export function cancelGrading(
  userId: string,
  taskId: string,
  jobId: string,
  reason: string
): void {
  emitCvGradingStatus({
    status: "failed",
    userId,
    taskId,
    jobId,
    error: reason,
  });
}

export async function failGradingIfStale(
  taskId: string,
  jobId: string,
  error: string,
  staleFilter: Record<string, unknown>
): Promise<boolean> {
  const claimed = await claimGradingTaskFailure(taskId, error, staleFilter);
  if (!claimed) {
    return false;
  }
  await cleanupUngradedBulkApplications(taskId);
  emitCvGradingStatus({ status: "failed", userId: "", taskId, jobId, error });
  return true;
}

export async function finishGrading(
  userId: string,
  taskId: string,
  jobId: string,
  outcome:
    | { ok: true; result: Record<string, unknown> }
    | { ok: false; error: string }
): Promise<void> {
  if (outcome.ok) {
    await completeGradingTask(taskId, outcome.result);
    emitCvGradingStatus({
      status: "completed",
      userId,
      taskId,
      jobId,
      result: outcome.result,
    });
    return;
  }
  const claimed = await claimGradingTaskFailure(taskId, outcome.error);
  if (!claimed) {
    return;
  }
  await cleanupUngradedBulkApplications(taskId);
  emitCvGradingStatus({
    status: "failed",
    userId,
    taskId,
    jobId,
    error: outcome.error,
  });
}
