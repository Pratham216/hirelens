import { REALTIME_EVENTS } from "@hirelens/contracts/realtime-events";
import type { ProgressEntry } from "../../types/interview-progress-entry.type";
import { emitProcessingEvent } from "../../utils/emit-to-room.util";
import {
  getProcessingProgress,
  INTERVIEW_PROGRESS_NS,
  setProcessingProgress,
} from "../../utils/processing-progress.redis";

const INTERVIEW_STAGE_PERCENT = {
  received_request: 5,
  extracting_jd: 15,
  uploading_resume: 25,
  parsing_resume: 40,
  parallel_processing: 50,
  cv_grading: 65,
  creating_scenario: 92,
  saving_user: 97,
  completed: 100,
  duplicate_interview: 0,
  canceled: 0,
} as const;

export type InterviewStage = keyof typeof INTERVIEW_STAGE_PERCENT;

export function interviewStagePercent(stage: InterviewStage): number {
  return INTERVIEW_STAGE_PERCENT[stage];
}

export async function reportInterviewStage(
  requestId: string,
  userId: string,
  stage: InterviewStage
): Promise<void> {
  if (!requestId) {
    return;
  }
  const percent = INTERVIEW_STAGE_PERCENT[stage];
  const prev =
    (await getProcessingProgress(INTERVIEW_PROGRESS_NS, requestId)) ?? {};
  const next: ProgressEntry = {
    ...(prev as Partial<ProgressEntry>),
    percent,
    status: stage,
    ...(userId ? { userId } : {}),
  };
  await setProcessingProgress(INTERVIEW_PROGRESS_NS, requestId, {
    percent: next.percent ?? percent,
    status: next.status ?? stage,
    canceled: next.canceled,
    scenarioId: next.scenarioId,
    userId: next.userId,
  });
  const resolvedUserId = String(next.userId || userId || "");
  const done = percent >= 100 || stage === "completed";

  if (done) {
    emitProcessingEvent(
      REALTIME_EVENTS.PROCESSING_COMPLETED,
      resolvedUserId,
      requestId,
      {
        taskId: requestId,
        userId: resolvedUserId,
        percent,
        message: stage,
        result: next.scenarioId,
      }
    );
    return;
  }

  emitProcessingEvent(
    REALTIME_EVENTS.PROCESSING_PROGRESS,
    resolvedUserId,
    requestId,
    {
      taskId: requestId,
      userId: resolvedUserId,
      status: "processing",
      percent,
      message: stage,
    }
  );
}
