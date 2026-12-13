import { REALTIME_EVENTS } from "@hirelens/contracts/realtime-events";
import { emitProcessingEvent } from "../../utils/emit-to-room.util";
import {
  deleteProcessingProgress,
  getProcessingProgress,
  RESUME_ANALYSIS_PROGRESS_NS,
  setProcessingProgress,
} from "../../utils/processing-progress.redis";

const RESUME_ANALYSIS_STAGE_PERCENT = {
  starting: 0,
  jd_analyzed: 40,
  cv_rated: 75,
} as const;

export type ResumeAnalysisStage = keyof typeof RESUME_ANALYSIS_STAGE_PERCENT;

interface ResumeAnalysisProgressEntry {
  percent: number;
  status: string;
  cancelled?: boolean;
}

async function getResumeAnalysisProgress(
  requestId: string
): Promise<ResumeAnalysisProgressEntry | undefined> {
  const fromRedis = await getProcessingProgress(
    RESUME_ANALYSIS_PROGRESS_NS,
    requestId
  );
  if (!fromRedis) {
    return undefined;
  }
  return {
    percent: fromRedis.percent,
    status: fromRedis.status,
    cancelled: fromRedis.cancelled ?? fromRedis.canceled,
  };
}

async function setResumeAnalysisProgress(
  requestId: string,
  entry: ResumeAnalysisProgressEntry
): Promise<void> {
  await setProcessingProgress(RESUME_ANALYSIS_PROGRESS_NS, requestId, {
    percent: entry.percent,
    status: entry.status,
    cancelled: entry.cancelled,
  });
}

export async function startResumeAnalysis(
  requestId: string | undefined,
  userId = ""
): Promise<{ cancelled: boolean }> {
  if (!requestId) {
    return { cancelled: false };
  }

  const existingEntry = await getResumeAnalysisProgress(requestId);
  if (existingEntry?.cancelled) {
    await deleteProcessingProgress(RESUME_ANALYSIS_PROGRESS_NS, requestId);
    return { cancelled: true };
  }

  if (!existingEntry) {
    await setResumeAnalysisProgress(requestId, {
      percent: RESUME_ANALYSIS_STAGE_PERCENT.starting,
      status: "starting",
    });
  }

  emitProcessingEvent(REALTIME_EVENTS.PROCESSING_PROGRESS, userId, requestId, {
    taskId: requestId,
    userId,
    status: "processing",
    percent: RESUME_ANALYSIS_STAGE_PERCENT.starting,
    message: "starting",
  });

  return { cancelled: false };
}

export function reportResumeAnalysisStage(
  requestId: string | undefined,
  userId: string,
  stage: ResumeAnalysisStage
): void {
  if (!requestId) {
    return;
  }
  const percent = RESUME_ANALYSIS_STAGE_PERCENT[stage];
  setResumeAnalysisProgress(requestId, { percent, status: stage });
  emitProcessingEvent(REALTIME_EVENTS.PROCESSING_PROGRESS, userId, requestId, {
    taskId: requestId,
    userId,
    status: "processing",
    percent,
    message: stage,
  });
}

export function finishResumeAnalysis(
  requestId: string | undefined,
  userId: string,
  outcome: { ok: true; result?: unknown } | { ok: false; error: string }
): void {
  if (!requestId) {
    return;
  }

  if (outcome.ok) {
    emitProcessingEvent(
      REALTIME_EVENTS.PROCESSING_COMPLETED,
      userId,
      requestId,
      {
        taskId: requestId,
        userId,
        result: outcome.result,
      }
    );
  } else {
    emitProcessingEvent(REALTIME_EVENTS.PROCESSING_FAILED, userId, requestId, {
      taskId: requestId,
      userId,
      error: outcome.error,
    });
  }

  deleteProcessingProgress(RESUME_ANALYSIS_PROGRESS_NS, requestId);
}
